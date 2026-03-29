const express = require('express');
const router = express.Router();
const configController = require('./config.controller');

// Public route - Get sidebar configuration
router.get('/sidebar', configController.getSidebarConfig);

// Public route - Workspaces + roles for a tenant
router.get('/workspace', configController.getWorkspaceConfig);

module.exports = router;
