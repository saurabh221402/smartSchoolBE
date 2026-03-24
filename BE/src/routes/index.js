const express = require('express');
const router = express.Router();

// Import route modules
const configRoutes = require('./configRoutes');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');

// Define routes
router.use('/auth', authRoutes);
router.use('/config', configRoutes);
router.use('/users', userRoutes);

// Default API info endpoint
router.get('/', (req, res) => {
  console.log("==>In API info endpoint");
  res.json({
    status: 'success',
    message: 'API is running',
    version: '1.0.0',
    databases: {
      mongodb: 'Navigation Config',
      mysql: 'Users, Workspaces, Roles, Permissions',
    },
    endpoints: {
      auth: '/api/v1/auth/login',
      config: {
        sidebar: '/api/v1/config/sidebar',
        workspace: '/api/v1/config/workspace?tenant_id=1',
      },
    },
  });
});

module.exports = router;
