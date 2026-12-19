const express = require('express');
const {
  getMe,
  updateMe,
  changePassword,
  updateTheme
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const {
  validateUserUpdate,
  validatePasswordChange
} = require('../middleware/validate');

const router = express.Router();

// Apply auth middleware to all routes
router.use(protect);

router.get('/me', getMe);
router.patch('/me', validateUserUpdate, updateMe);
router.patch('/me/password', validatePasswordChange, changePassword);
router.patch('/me/theme', updateTheme);

module.exports = router;