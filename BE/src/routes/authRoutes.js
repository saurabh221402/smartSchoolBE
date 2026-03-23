const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { loginValidator } = require('../validators/authValidator');
const validate = require('../middlewares/validationMiddleware');
console.log("==>In authRoutes");
// Login route
router.post('/login', loginValidator, validate, authController.login);

module.exports = router;
