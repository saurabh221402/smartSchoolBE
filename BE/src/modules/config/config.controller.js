const asyncHandler = require('../../common/utils/asyncHandler');
const ApiResponse = require('../../common/utils/ApiResponse');
const configService = require('./config.service');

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

/**
 * @desc    Get workspace + role lists for UI (tenant-scoped workspaces)
 * @route   GET /api/v1/config/workspace
 * @access  Public
 * @query   tenant_id — optional, defaults to 1
 */
const getWorkspaceConfig = asyncHandler(async (req, res) => {
  const tenantId = req.query.tenant_id != null ? req.query.tenant_id : '1';
  const payload = await configService.getWorkspaceConfig(tenantId);

  res.status(200).json(
    new ApiResponse(200, payload, 'Workspace configuration retrieved successfully')
  );
});

module.exports = {
  getSidebarConfig,
  getWorkspaceConfig,
};
