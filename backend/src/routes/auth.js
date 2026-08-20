const router = require('express').Router();
const { login, getProfile, updateProfile, changePassword, logout } = require('../controllers/authController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.post('/login', login);
router.get('/profile', authenticate, authorizeAdmin, getProfile);
router.put('/profile', authenticate, authorizeAdmin, updateProfile);
router.put('/change-password', authenticate, authorizeAdmin, changePassword);
router.post('/logout', authenticate, authorizeAdmin, logout);

module.exports = router;
