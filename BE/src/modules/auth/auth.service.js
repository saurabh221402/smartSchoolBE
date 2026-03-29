const jwt = require('jsonwebtoken');
const { User, Workspace, Role, UserWorkspace } = require('../../common/models/mysql');
const ApiError = require('../../common/utils/ApiError');
const config = require('../../common/config/config');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs/dist/bcrypt');

/**
 * Generate JWT token
 */
const generateToken = (userId, tenantId) => {
  const payload = {
    id: userId,
    tenant_id: tenantId,
    iat: Math.floor(Date.now() / 1000),
  };

  const token = jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expire,
  });

  // Calculate expiration timestamp
  const expiresIn = config.jwt.expire;
  let expirationSeconds;

  if (expiresIn.endsWith('d')) {
    expirationSeconds = parseInt(expiresIn) * 24 * 60 * 60;
  } else if (expiresIn.endsWith('h')) {
    expirationSeconds = parseInt(expiresIn) * 60 * 60;
  } else if (expiresIn.endsWith('m')) {
    expirationSeconds = parseInt(expiresIn) * 60;
  } else {
    expirationSeconds = parseInt(expiresIn);
  }

  const expiresAt = Math.floor(Date.now() / 1000) + expirationSeconds;

  return { token, expiresAt };
};

/**
 * Login user with username/email and password
 */
const loginUser = async (identifier, password) => {
  // Find user by username or email
  const user = await User.findOne({
    where: {
      [Op.or]: [{ username: identifier }, { email: identifier }],
    },
  });
  console.log("==> User found:", user, password, identifier, user?.password_hash);
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  // Check password
  // const isPasswordValid = await user.comparePassword(password);
  const isPasswordValid = bcrypt.compareSync(password, user.password_hash);

if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid credentials');
  }

  // Get user's workspaces with roles
  const userWorkspaces = await UserWorkspace.findAll({
    where: { user_id: user.user_id },
    include: [
      {
        model: Workspace,
        as: 'workspace',
        attributes: ['workspace_id', 'name'],
      },
      {
        model: Role,
        as: 'role',
        attributes: ['name'],
      },
    ],
  });

  // Format workspaces
  const workspaces = userWorkspaces.map((uw) => ({
    workspace_id: `ws_${uw.workspace.workspace_id}`,
    name: uw.workspace.name,
    role: uw.role.name,
  }));

  // Generate JWT token
  const { token, expiresAt } = generateToken(user.user_id, user.tenant_id);

  // Format response
  const response = {
    user: {
      id: `usr_${user.user_id}`,
      name: user.username,
      email: user.email,
      is_superadmin: user.is_superadmin,
    },
    auth: {
      token,
      expires_at: expiresAt,
    },
    workspaces,
  };

  return response;
};

module.exports = {
  loginUser,
};
