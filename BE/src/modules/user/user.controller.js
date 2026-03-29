const asyncHandler = require('../../common/utils/asyncHandler');
const ApiResponse = require('../../common/utils/ApiResponse');
const ApiError = require('../../common/utils/ApiError');
const userService = require('./user.service');

const parseUserIdParam = (id) => {
  const userId = parseInt(String(id), 10);
  if (Number.isNaN(userId) || userId < 1) {
    throw new ApiError(400, 'Invalid user id');
  }
  return userId;
};

/**
 * Create a new user
 * @route POST /api/v1/users/create
 * @access Private
 */
const createUser = asyncHandler(async (req, res) => {
  const userData = req.body;
  const tenantId = req.user.tenant_id;
  const newUser = await userService.createUser(userData, tenantId);

  res.status(201).json(new ApiResponse(201, newUser, 'User created successfully'));
});

/**
 * Get list of users (with workspace assignments)
 * @route GET /api/v1/users/list
 * @access Private
 */
const listUsers = asyncHandler(async (req, res) => {
  const tenantId = req.user.tenant_id;
  const usersList = await userService.listUsers(tenantId, req.query);

  res.status(200).json(
    new ApiResponse(200, usersList, 'Users list retrieved successfully')
  );
});

/**
 * Get user by ID
 * @route GET /api/v1/users/:id
 * @access Private
 */
const getUserById = asyncHandler(async (req, res) => {
  const userId = parseUserIdParam(req.params.id);
  const tenantId = req.user.tenant_id;

  const user = await userService.getUserById(userId, tenantId);

  res.status(200).json(new ApiResponse(200, user, 'User retrieved successfully'));
});

/**
 * Update user
 * @route PUT /api/v1/users/:id
 * @access Private
 */
const updateUser = asyncHandler(async (req, res) => {
  const userId = parseUserIdParam(req.params.id);
  const tenantId = req.user.tenant_id;

  const updated = await userService.updateUser(userId, tenantId, req.body);

  res.status(200).json(new ApiResponse(200, updated, 'User updated successfully'));
});

/**
 * Delete user
 * @route DELETE /api/v1/users/:id
 * @access Private
 */
const deleteUser = asyncHandler(async (req, res) => {
  const userId = parseUserIdParam(req.params.id);
  const tenantId = req.user.tenant_id;

  const result = await userService.deleteUser(userId, tenantId);

  res.status(200).json(new ApiResponse(200, result, 'User deleted successfully'));
});

module.exports = {
  createUser,
  getUserById,
  listUsers,
  updateUser,
  deleteUser,
};
