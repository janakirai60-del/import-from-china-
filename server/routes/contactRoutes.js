const express = require('express');
const router = express.Router();
const {
  createContact,
  getContacts,
  getContact,
  updateContact,
  deleteContact,
  getContactStats,
} = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/auth');
const { validators, handleValidationErrors } = require('../validators');

// Public route
router.post(
  '/',
  validators.createContact,
  handleValidationErrors,
  createContact
);

// Admin routes
router.get(
  '/',
  protect,
  authorize('admin'),
  getContacts
);
router.get(
  '/stats',
  protect,
  authorize('admin'),
  getContactStats
);
router.get(
  '/:id',
  protect,
  authorize('admin'),
  getContact
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  validators.updateContactStatus,
  handleValidationErrors,
  updateContact
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  deleteContact
);

module.exports = router;
