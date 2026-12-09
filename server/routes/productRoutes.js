const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getProductsByCategory,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const { validators, handleValidationErrors } = require('../validators');

// Public routes
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get(
  '/category/:categoryId',
  getProductsByCategory
);
router.get(
  '/:id',
  validators.productId,
  handleValidationErrors,
  getProduct
);

// Admin routes
router.post(
  '/',
  protect,
  authorize('admin'),
  validators.createProduct,
  handleValidationErrors,
  createProduct
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  validators.updateProduct,
  handleValidationErrors,
  updateProduct
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  validators.productId,
  handleValidationErrors,
  deleteProduct
);

module.exports = router;
