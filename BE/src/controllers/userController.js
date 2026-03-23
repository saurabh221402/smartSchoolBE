const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const userService = require('../services/userService');

/**
 * Create a new user
 * @route POST /api/v1/users/create
 * @access Private (Superadmin or Admin with user management rights)
 */
const createUser = asyncHandler(async (req, res) => {
  const userData = req.body;
  const tenantId = req.user.tenant_id; // Get from authenticated user
console.log('==>Creating user:', userData, tenantId);
  const newUser = await userService.createUser(userData, tenantId);

  res.status(201).json(
    new ApiResponse(201, newUser, 'User created successfully')
  );
});

/**
 * Get user by ID
 * @route GET /api/v1/users/:id
 * @access Private
 */
const getUserById = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const tenantId = req.user.tenant_id;

  const user = await userService.getUserById(userId, tenantId);

  res.status(200).json(
    new ApiResponse(200, user, 'User retrieved successfully')
  );
});

/**
 * Get list of users
 * @route GET /api/v1/users/list
 * @access Private
 */
const listUsers = asyncHandler(async (req, res) => {
  const tenantId = req.user.tenant_id;
  console.log("==>Listing users for tenant: controller", req);
  const usersList = await userService.listUsers(tenantId);

  res.status(200).json(
    new ApiResponse(200, usersList, 'Users list retrieved successfully')
  );
});

module.exports = {
  createUser,
  getUserById,
  listUsers,
};