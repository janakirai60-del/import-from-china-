const express = require('express');
const router = express.Router();
const {
  createQuotation,
  getQuotations,
  getQuotation,
  updateQuotation,
  deleteQuotation,
  getQuotationStats,
} = require('../controllers/quotationController');
const { protect, authorize } = require('../middleware/auth');
const { validators, handleValidationErrors } = require('../validators');

// Admin routes
router.post(
  '/',
  protect,
  authorize('admin'),
  validators.createQuotation,
  handleValidationErrors,
  createQuotation
);
router.get(
  '/',
  protect,
  authorize('admin'),
  getQuotations
);
router.get(
  '/stats',
  protect,
  authorize('admin'),
  getQuotationStats
);
router.get(
  '/:id',
  protect,
  authorize('admin'),
  getQuotation
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  validators.updateQuotationStatus,
  handleValidationErrors,
  updateQuotation
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  deleteQuotation
);

module.exports = router;
