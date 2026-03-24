const { body } = require('express-validator');

// User creation validation
const createUserValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Username must be between 3 and 100 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  
  body('workspace_config')
    .isArray({ min: 1 })
    .withMessage('At least one workspace configuration is required'),
  
  body('workspace_config.*.workspace_id')
    .isInt({ min: 1 })
    .withMessage('Valid workspace_id is required'),
  
  body('workspace_config.*.role_name')
    .trim()
    .notEmpty()
    .withMessage('Role name is required for each workspace'),
];

/** All fields optional; password validated only when provided */
const updateUserValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Username must be between 3 and 100 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]/)
    .withMessage(
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
  body('workspace_config')
    .optional()
    .isArray()
    .withMessage('workspace_config must be an array'),
  body('workspace_config.*.workspace_id')
    .if(body('workspace_config').isArray({ min: 1 }))
    .isInt({ min: 1 })
    .withMessage('Valid workspace_id is required'),
  body('workspace_config.*.role_name')
    .if(body('workspace_config').isArray({ min: 1 }))
    .trim()
    .notEmpty()
    .withMessage('Role name is required for each workspace'),
];

module.exports = {
  createUserValidator,
  updateUserValidator,
};
