const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { createUserValidator } = require('../validators/userValidator');
const validate = require('../middlewares/validationMiddleware');
const { protect } = require('../middlewares/authMiddleware');

// All user routes require authentication
router.use(protect);

/**
 * @route POST /api/v1/users/create
 * @desc Create a new user with workspace assignments
 * @access Private (Authenticated users - Superadmin or Admin)
 */
router.post('/create', createUserValidator, validate, userController.createUser);

/**
 * @route GET /api/v1/users/:id
 * @desc Get user by ID
 * @access Private
 */
router.get('/:id', userController.getUserById);

/**
 * @route GET /api/v1/users/list
 * @desc Get list of users
 * @access Private
 */
router.get('/list', userController.listUsers);

module.exports = router;
