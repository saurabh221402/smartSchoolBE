const Navigation = require('../models/mongodb/Navigation');
const ApiError = require('../utils/ApiError');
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

module.exports = {
  getSidebarConfig,
};
