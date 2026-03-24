const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { createUserValidator, updateUserValidator } = require('../validators/userValidator');
const validate = require('../middlewares/validationMiddleware');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

/**
 * @route POST /api/v1/users/create
 * @desc Create a new user with workspace assignments
 * @access Private
 */
router.post('/create', createUserValidator, validate, userController.createUser);

/**
 * @route GET /api/v1/users/list
 * @desc Get users for the authenticated tenant with workspaces and roles
 * @access Private
 */
router.get('/list', userController.listUsers);

/**
 * @route PUT /api/v1/users/:id
 * @desc Update user (profile, optional password, optional workspace assignments)
 * @access Private
 */
router.put('/:id', updateUserValidator, validate, userController.updateUser);

/**
 * @route DELETE /api/v1/users/:id
 * @desc Delete user (removes user_workspaces, then user) within tenant
 * @access Private
 */
router.delete('/:id', userController.deleteUser);

/**
 * @route GET /api/v1/users/:id
 * @desc Get user by ID with workspace assignments
 * @access Private
 */
router.get('/:id', userController.getUserById);

module.exports = router;
