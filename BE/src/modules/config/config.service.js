const Navigation = require('./config.model');
const { Workspace, Role } = require('../../common/models/mysql');
const ApiError = require('../../common/utils/ApiError');
const mongoose = require('mongoose');

/**
 * Get sidebar navigation configuration (static config ID)
 */
const getSidebarConfig = async () => {
  // Static config ID
  const configId = '697e6923334b6c7b5d2a0d3d';

  // Validate ObjectId
  if (!mongoose.Types.ObjectId.isValid(configId)) {
    throw new ApiError(400, 'Invalid configuration ID');
  }

  const config = await Navigation.findById(configId, { sidebarNavSection: 1, _id: 0 });
  console.log("==>config", config);
  if (!config) {
    throw new ApiError(404, 'Sidebar configuration not found');
  }

  return config;
};

/**
 * Workspaces for a tenant + all roles (for assignment / signup UIs).
 */
const getWorkspaceConfig = async (tenantId) => {
  const tid = parseInt(String(tenantId), 10);
  if (Number.isNaN(tid) || tid < 1) {
    throw new ApiError(400, 'Invalid tenant_id');
  }

  const workspaces = await Workspace.findAll({
    where: { tenant_id: tid },
    attributes: ['workspace_id', 'name'],
    order: [['workspace_id', 'ASC']],
  });

  const roles = await Role.findAll({
    attributes: ['role_id', 'name'],
    order: [['role_id', 'ASC']],
  });

  return {
    workspace_config: {
      workspaces: workspaces.map((w) => ({
        id: w.workspace_id,
        name: w.name,
      })),
      roles: roles.map((r) => ({
        id: r.role_id,
        name: r.name,
      })),
    },
  };
};

module.exports = {
  getSidebarConfig,
  getWorkspaceConfig,
};
