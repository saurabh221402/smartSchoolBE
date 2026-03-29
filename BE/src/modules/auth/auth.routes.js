const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const { loginValidator } = require('./auth.validator');
const validate = require('../../common/middlewares/validationMiddleware');
console.log("==>In authRoutes");
// Login route
router.post('/login', loginValidator, validate, authController.login);

module.exports = router;
