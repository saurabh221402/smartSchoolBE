const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const configService = require('../services/configService');

/**
 * @desc    Get sidebar navigation configuration
 * @route   GET /api/v1/config/sidebar
 * @access  Public
 */
const getSidebarConfig = asyncHandler(async (req, res) => {
  console.log("==>In controller");
  const config = await configService.getSidebarConfig();

  res.status(200).json(
    new ApiResponse(200, config, 'Sidebar configuration retrieved successfully')
  );
  
});

module.exports = {
  getSidebarConfig,
};
