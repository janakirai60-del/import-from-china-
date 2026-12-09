const express = require('express');
const router = express.Router();
const {
  createInquiry,
  getInquiries,
  getInquiry,
  updateInquiry,
  deleteInquiry,
  getInquiryStats,
} = require('../controllers/inquiryController');
const { protect, authorize } = require('../middleware/auth');
const { validators, handleValidationErrors } = require('../validators');

// Public route
router.post(
  '/',
  validators.createInquiry,
  handleValidationErrors,
  createInquiry
);

// Admin routes
router.get(
  '/',
  protect,
  authorize('admin'),
  getInquiries
);
router.get(
  '/stats',
  protect,
  authorize('admin'),
  getInquiryStats
);
router.get(
  '/:id',
  protect,
  authorize('admin'),
  getInquiry
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  validators.updateInquiryStatus,
  handleValidationErrors,
  updateInquiry
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  deleteInquiry
);

module.exports = router;
