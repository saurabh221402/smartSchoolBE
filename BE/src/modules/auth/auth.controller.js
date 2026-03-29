const asyncHandler = require('../../common/utils/asyncHandler');
const ApiResponse = require('../../common/utils/ApiResponse');
const authService = require('./auth.service');

/**
 * @desc    Login user (MySQL)
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  console.log("==>In authController", req.body);
  const result = await authService.loginUser(identifier, password);

  res.status(200).json(new ApiResponse(200, result, 'Login successful'));
});

module.exports = {
  login,
};
