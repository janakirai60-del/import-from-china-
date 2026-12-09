const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  logout,
  updateDetails,
  updatePassword,
  getUsers,
  getUser,
  updateUserRole,
  toggleUserActive,
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');
const { validators, handleValidationErrors } = require('../validators');

// Public routes
router.post(
  '/register',
  validators.register,
  handleValidationErrors,
  register
);
router.post(
  '/login',
  validators.login,
  handleValidationErrors,
  login
);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, updatePassword);

// Admin-only routes
router.get(
  '/users',
  protect,
  authorize('admin'),
  getUsers
);
router.get(
  '/users/:id',
  protect,
  authorize('admin'),
  getUser
);
router.put(
  '/users/:id/role',
  protect,
  authorize('admin'),
  updateUserRole
);
router.put(
  '/users/:id/toggle-active',
  protect,
  authorize('admin'),
  toggleUserActive
);

module.exports = router;
