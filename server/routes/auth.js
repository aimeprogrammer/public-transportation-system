const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth');
const { auth } = require('../middleware/auth');

// Public routes
router.post('/register/company', authController.registerCompany);
router.post('/register/driver', authController.registerDriver);
router.post('/register/customer', authController.registerCustomer);
router.post('/login', authController.login);

// Protected routes
router.get('/me', auth, authController.getCurrentUser);
router.put('/update-email', auth, authController.updateEmail);

module.exports = router;

