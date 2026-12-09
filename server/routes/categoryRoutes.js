const express = require('express');
const router = express.Router();
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');
const { validators, handleValidationErrors } = require('../validators');

// Public routes
router.get('/', getCategories);
router.get('/:id', validators.categoryId, handleValidationErrors, getCategory);

// Admin routes
router.post(
  '/',
  protect,
  authorize('admin'),
  validators.createCategory,
  handleValidationErrors,
  createCategory
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  validators.updateCategory,
  handleValidationErrors,
  updateCategory
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  validators.categoryId,
  handleValidationErrors,
  deleteCategory
);

module.exports = router;
