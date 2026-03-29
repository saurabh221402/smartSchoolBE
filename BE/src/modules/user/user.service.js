
const bcrypt = require('bcryptjs');
const { sequelize, User, Workspace, Role, UserWorkspace } = require('../../common/models/mysql');
const ApiError = require('../../common/utils/ApiError');
const { Op } = require('sequelize');

/** Escape `%`, `_`, `\` for SQL LIKE (MySQL default escape `\`) */
const escapeLike = (raw) => {
  if (raw == null) return '';
  return String(raw).replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
};

const userWorkspacesInclude = {
  model: UserWorkspace,
  as: 'userWorkspaces',
  required: false,
  include: [
    { model: Workspace, as: 'workspace', attributes: ['workspace_id', 'name'], required: true },
    { model: Role, as: 'role', attributes: ['role_id', 'name'], required: true },
  ],
};

const toUserDto = (userInstance) => {
  const j = userInstance.get({ plain: true });
  return {
    user_id: j.user_id,
    tenant_id: j.tenant_id,
    name: j.name,
    email: j.email,
    username: j.username,
    is_superadmin: j.is_superadmin,
    created_at: j.created_at,
    workspaces: (j.userWorkspaces || []).map((uw) => ({
      workspace_id: uw.workspace.workspace_id,
      workspace_name: uw.workspace.name,
      role_name: uw.role.name,
    })),
  };
};

/**
 * Create user_workspaces rows + return assignment DTOs (caller provides transaction).
 */
const applyWorkspaceAssignments = async (userId, tenantId, workspace_config, transaction) => {
  const workspaceAssignments = [];

  for (const config of workspace_config) {
    const { workspace_id, role_name } = config;

    const workspace = await Workspace.findOne({
      where: { workspace_id, tenant_id: tenantId },
      transaction,
    });

    if (!workspace) {
      throw new ApiError(
        404,
        `Workspace with ID ${workspace_id} not found or doesn't belong to this tenant`
      );
    }

    const role = await Role.findOne({
      where: { name: role_name },
      transaction,
    });

    if (!role) {
      throw new ApiError(404, `Role '${role_name}' not found`);
    }

    await UserWorkspace.create(
      {
        user_id: userId,
        workspace_id,
        role_id: role.role_id,
      },
      { transaction }
    );

    workspaceAssignments.push({
      workspace_id,
      workspace_name: workspace.name,
      role_name: role.name,
    });
  }

  return workspaceAssignments;
};

/**
 * Create a new user with workspace assignments
 */
const createUser = async (userData, tenantId) => {
  const { name, email, username, password, workspace_config } = userData;

  const transaction = await sequelize.transaction();

  try {
    const existingUser = await User.findOne({
      where: {
        tenant_id: tenantId,
        [Op.or]: [{ email }, { username }],
      },
      transaction,
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ApiError(409, 'Email already exists for this tenant');
      }
      throw new ApiError(409, 'Username already exists for this tenant');
    }

    const password_hash = await bcrypt.hash(password, 10);

    const newUser = await User.create(
      {
        tenant_id: tenantId,
        username,
        email,
        password_hash,
        name,
        is_superadmin: false,
      },
      { transaction }
    );

    const workspaceAssignments = await applyWorkspaceAssignments(
      newUser.user_id,
      tenantId,
      workspace_config,
      transaction
    );

    await transaction.commit();

    return {
      user_id: newUser.user_id,
      tenant_id: newUser.tenant_id,
      name: newUser.name,
      username: newUser.username,
      email: newUser.email,
      is_superadmin: newUser.is_superadmin,
      created_at: newUser.created_at,
      workspaces: workspaceAssignments,
    };
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    throw error;
  }
};

/**
 * Get user by ID (tenant-scoped) with workspaces
 */
const getUserById = async (userId, tenantId) => {
  const user = await User.findOne({
    where: {
      user_id: userId,
      tenant_id: tenantId,
    },
    attributes: { exclude: ['password_hash'] },
    include: [userWorkspacesInclude],
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return toUserDto(user);
};

/**
 * Update user: name, email, username, optional password, optional workspace_config (replaces assignments)
 */
const updateUser = async (userId, tenantId, body) => {
  const { name, email, username, password, workspace_config } = body;

  const transaction = await sequelize.transaction();

  try {
    const user = await User.findOne({
      where: {
        user_id: userId,
        tenant_id: tenantId,
      },
      transaction,
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    if (email !== undefined) {
      const emailTaken = await User.findOne({
        where: {
          tenant_id: tenantId,
          email,
          user_id: { [Op.ne]: userId },
        },
        transaction,
      });
      if (emailTaken) {
        throw new ApiError(409, 'Email already exists for this tenant');
      }
    }

    if (username !== undefined) {
      const usernameTaken = await User.findOne({
        where: {
          tenant_id: tenantId,
          username,
          user_id: { [Op.ne]: userId },
        },
        transaction,
      });
      if (usernameTaken) {
        throw new ApiError(409, 'Username already exists for this tenant');
      }
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (username !== undefined) updates.username = username;
    if (password !== undefined) {
      updates.password_hash = await bcrypt.hash(password, 10);
    }

    if (Object.keys(updates).length > 0) {
      await user.update(updates, { transaction });
    }

    if (workspace_config !== undefined) {
      await UserWorkspace.destroy({
        where: { user_id: userId },
        transaction,
      });
      await applyWorkspaceAssignments(userId, tenantId, workspace_config, transaction);
    }

    await transaction.commit();

    const reloaded = await User.findOne({
      where: { user_id: userId, tenant_id: tenantId },
      attributes: { exclude: ['password_hash'] },
      include: [userWorkspacesInclude],
    });

    return toUserDto(reloaded);
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    throw error;
  }
};

/**
 * Delete user: remove user_workspaces then user (same tenant only)
 */
const deleteUser = async (userId, tenantId) => {
  const transaction = await sequelize.transaction();

  try {
    const user = await User.findOne({
      where: {
        user_id: userId,
        tenant_id: tenantId,
      },
      transaction,
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    await UserWorkspace.destroy({
      where: { user_id: userId },
      transaction,
    });

    await user.destroy({ transaction });

    await transaction.commit();
    return { success: true };
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    throw error;
  }
};

/**
 * user_workspaces include; when uwWhere has keys, only users with a matching assignment are returned.
 */
const buildListUserWorkspacesInclude = (uwWhere) => {
  const hasUwWhere = uwWhere && Object.keys(uwWhere).length > 0;
  return {
    model: UserWorkspace,
    as: 'userWorkspaces',
    required: hasUwWhere,
    ...(hasUwWhere ? { where: uwWhere } : {}),
    include: [
      {
        model: Workspace,
        as: 'workspace',
        attributes: ['workspace_id', 'name'],
        required: true,
      },
      {
        model: Role,
        as: 'role',
        attributes: ['role_id', 'name'],
        required: true,
      },
    ],
  };
};

/**
 * List users in tenant with workspace + role per assignment.
 * Query filters (all optional, combined with AND):
 * - workspace_id: user has an assignment in this workspace (must belong to tenant)
 * - role_id / role_name: user has an assignment with this role (if both, must refer to same role)
 * - search / q: case-sensitive substring match on name OR email OR username (DB collation may affect case)
 */
const listUsers = async (tenantId, query = {}) => {
  const searchRaw = query.search != null && query.search !== '' ? query.search : query.q;
  const userWhere = { tenant_id: tenantId };

  if (searchRaw != null && String(searchRaw).trim() !== '') {
    const term = `%${escapeLike(String(searchRaw).trim())}%`;
    userWhere[Op.or] = [
      { name: { [Op.like]: term } },
      { email: { [Op.like]: term } },
      { username: { [Op.like]: term } },
    ];
  }

  const uwWhere = {};

  if (query.workspace_id != null && String(query.workspace_id).trim() !== '') {
    const wid = parseInt(String(query.workspace_id), 10);
    if (Number.isNaN(wid) || wid < 1) {
      throw new ApiError(400, 'Invalid workspace_id');
    }
    const ws = await Workspace.findOne({
      where: { workspace_id: wid, tenant_id: tenantId },
    });
    if (!ws) {
      throw new ApiError(400, 'Workspace not found for this tenant');
    }
    uwWhere.workspace_id = wid;
  }

  const hasRoleId =
    query.role_id != null && String(query.role_id).trim() !== '';
  const roleNameTrimmed =
    query.role_name != null && String(query.role_name).trim() !== ''
      ? String(query.role_name).trim()
      : null;

  if (hasRoleId) {
    const rid = parseInt(String(query.role_id), 10);
    if (Number.isNaN(rid) || rid < 1) {
      throw new ApiError(400, 'Invalid role_id');
    }
    const roleById = await Role.findByPk(rid);
    if (!roleById) {
      throw new ApiError(400, 'Invalid role_id');
    }
    if (roleNameTrimmed && roleById.name !== roleNameTrimmed) {
      throw new ApiError(400, 'role_id and role_name refer to different roles');
    }
    uwWhere.role_id = rid;
  } else if (roleNameTrimmed) {
    const roleByName = await Role.findOne({ where: { name: roleNameTrimmed } });
    if (!roleByName) {
      throw new ApiError(400, 'Unknown role_name');
    }
    uwWhere.role_id = roleByName.role_id;
  }

  const uwInclude = buildListUserWorkspacesInclude(uwWhere);

  const rows = await User.findAll({
    where: userWhere,
    attributes: { exclude: ['password_hash'] },
    include: [uwInclude],
    order: [
      ['user_id', 'ASC'],
      [{ model: UserWorkspace, as: 'userWorkspaces' }, 'workspace_id', 'ASC'],
    ],
    subQuery: false,
  });

  return rows.map(toUserDto);
};

module.exports = {
  createUser,
  getUserById,
  listUsers,
  updateUser,
  deleteUser,
};
