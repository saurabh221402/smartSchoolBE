
const bcrypt = require('bcryptjs');
const { sequelize, User, Workspace, Role, UserWorkspace } = require('../models/mysql');
const ApiError = require('../utils/ApiError');
const { Op, QueryTypes } = require('sequelize');

/**
 * Create a new user with workspace assignments
 * @param {Object} userData - User data including workspace_config
 * @param {number} tenantId - Tenant ID from authenticated user
 * @returns {Object} Created user with workspace assignments
 */
const createUser = async (userData, tenantId) => {
  const { name, email, username, password, workspace_config } = userData;

  // Start transaction
  const transaction = await sequelize.transaction();

  try {
    // 1. Check for duplicate email/username in the same tenant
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

    // 2. Hash password securely
    const password_hash = await bcrypt.hash(password, 10);

    // 3. Insert user into users table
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

    // 4. Process workspace configurations
    const workspaceAssignments = [];

    for (const config of workspace_config) {
      const { workspace_id, role_name } = config;

      // Verify workspace belongs to the same tenant
      const workspace = await Workspace.findOne({
        where: {
          workspace_id,
          tenant_id: tenantId,
        },
        transaction,
      });

      if (!workspace) {
        throw new ApiError(404, `Workspace with ID ${workspace_id} not found or doesn't belong to this tenant`);
      }

      // Lookup role by name
      const role = await Role.findOne({
        where: { name: role_name },
        transaction,
      });

      if (!role) {
        throw new ApiError(404, `Role '${role_name}' not found`);
      }

      // Insert into user_workspaces
      await UserWorkspace.create(
        {
          user_id: newUser.user_id,
          workspace_id,
          role_id: role.role_id,
        },
        { transaction }
      );

      workspaceAssignments.push({
        workspace_id,
        workspace_name: workspace.name,
        role_id: role.role_id,
        role_name: role.name,
      });
    }

    // Commit transaction
    await transaction.commit();

    // Return user without password_hash
    const userResponse = {
      user_id: newUser.user_id,
      tenant_id: newUser.tenant_id,
      username: newUser.username,
      email: newUser.email,
      is_superadmin: newUser.is_superadmin,
      created_at: newUser.created_at,
      workspaces: workspaceAssignments,
    };

    return userResponse;
  } catch (error) {
    // Only rollback if transaction is still active
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    throw error;
  }
};

/**
 * Get user by ID
 */
const getUserById = async (userId, tenantId) => {
  const user = await User.findOne({
    where: {
      user_id: userId,
      tenant_id: tenantId,
    },
    attributes: { exclude: ['password_hash'] },
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
};

/**
 * Update user
 */
const updateUser = async (userId, userData, tenantId) => {
  const user = await User.findOne({
    where: {
      user_id: userId,
      tenant_id: tenantId,
    },
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  await user.update(userData);
  return user;
};

/**
 * Delete user
 */
const deleteUser = async (userId, tenantId) => {
  const user = await User.findOne({
    where: {
      user_id: userId,
      tenant_id: tenantId,
    },
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  await user.destroy();
  return user;
};

/**
 * Get list of users
 */
const listUsers = async (tenantId) => {
  const users = await sequelize.query(
    `SELECT user_id, email, username, name, is_superadmin, created_at
     FROM users
     WHERE tenant_id = ?`,
    {
      replacements: [tenantId],
      type: QueryTypes.SELECT,
    }
  );
  console.log("==> Users retrieved from DB:", users);
  return users;
};

module.exports = {
  createUser,
  getUserById,
  listUsers,
  updateUser,
  deleteUser,
};
