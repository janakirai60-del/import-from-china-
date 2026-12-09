const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

// Validation rules
const validators = {
  // Auth validators
  register: [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required')
      .isLength({ max: 50 })
      .withMessage('Name cannot be more than 50 characters'),
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters'),
    body('role')
      .optional()
      .isIn(['admin', 'customer'])
      .withMessage('Invalid role'),
    body('phone').optional().trim(),
    body('company').optional().trim(),
  ],
  login: [
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  updateProfile: [
    body('name')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('Name cannot be more than 50 characters'),
    body('email')
      .optional()
      .trim()
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail(),
    body('phone').optional().trim(),
    body('company').optional().trim(),
  ],
  changePassword: [
    body('currentPassword')
      .notEmpty()
      .withMessage('Current password is required'),
    body('newPassword')
      .notEmpty()
      .withMessage('New password is required')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters'),
  ],

  // Category validators
  createCategory: [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Category name is required')
      .isLength({ max: 50 })
      .withMessage('Category name cannot be more than 50 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Description cannot be more than 500 characters'),
    body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
    body('sortOrder').optional().isInt({ min: 0 }).withMessage('Sort order must be a positive integer'),
  ],
  updateCategory: [
    param('id').isMongoId().withMessage('Invalid category ID'),
    body('name')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('Category name cannot be more than 50 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Description cannot be more than 500 characters'),
    body('isActive').optional().isBoolean(),
    body('sortOrder').optional().isInt({ min: 0 }),
  ],
  categoryId: [
    param('id').isMongoId().withMessage('Invalid category ID'),
  ],

  // Product validators
  createProduct: [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Product name is required')
      .isLength({ max: 100 })
      .withMessage('Product name cannot be more than 100 characters'),
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Description is required'),
    body('shortDescription')
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Short description cannot be more than 300 characters'),
    body('category')
      .notEmpty()
      .withMessage('Category is required')
      .isMongoId()
      .withMessage('Invalid category ID'),
    body('price')
      .notEmpty()
      .withMessage('Price is required')
      .isNumeric()
      .withMessage('Price must be a number')
      .isFloat({ min: 0 })
      .withMessage('Price cannot be negative'),
    body('currency')
      .optional()
      .isIn(['USD', 'CNY', 'NPR', 'EUR', 'GBP'])
      .withMessage('Invalid currency'),
    body('moq')
      .notEmpty()
      .withMessage('MOQ is required')
      .isInt({ min: 1 })
      .withMessage('MOQ must be at least 1'),
    body('leadTime').optional().trim(),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a positive integer'),
    body('isActive').optional().isBoolean(),
    body('isFeatured').optional().isBoolean(),
    body('tags').optional().isArray(),
    body('originCountry').optional().trim(),
    body('destinationCountry').optional().trim(),
  ],
  updateProduct: [
    param('id').isMongoId().withMessage('Invalid product ID'),
    body('name')
      .optional()
      .trim()
      .isLength({ max: 100 }),
    body('description').optional().trim(),
    body('shortDescription')
      .optional()
      .trim()
      .isLength({ max: 300 }),
    body('category').optional().isMongoId().withMessage('Invalid category ID'),
    body('price')
      .optional()
      .isNumeric()
      .withMessage('Price must be a number')
      .isFloat({ min: 0 }),
    body('currency')
      .optional()
      .isIn(['USD', 'CNY', 'NPR', 'EUR', 'GBP']),
    body('moq')
      .optional()
      .isInt({ min: 1 }),
    body('leadTime').optional().trim(),
    body('stock').optional().isInt({ min: 0 }),
    body('isActive').optional().isBoolean(),
    body('isFeatured').optional().isBoolean(),
    body('tags').optional().isArray(),
  ],
  productId: [
    param('id').isMongoId().withMessage('Invalid product ID'),
  ],

  // Inquiry validators
  createInquiry: [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required')
      .isLength({ max: 100 }),
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail(),
    body('phone').optional().trim(),
    body('company').optional().trim(),
    body('category').optional().trim(),
    body('product').optional().isMongoId().withMessage('Invalid product ID'),
    body('message')
      .trim()
      .notEmpty()
      .withMessage('Message is required')
      .isLength({ max: 2000 }),
    body('quantity').optional().isInt({ min: 1 }),
    body('targetPrice').optional().isFloat({ min: 0 }),
    body('deliveryDate').optional().isISO8601().toDate(),
    body('priority').optional().isIn(['low', 'medium', 'high']),
    body('source').optional().isIn(['website', 'whatsapp', 'email', 'phone']),
  ],
  updateInquiryStatus: [
    param('id').isMongoId().withMessage('Invalid inquiry ID'),
    body('status')
      .isIn(['new', 'contacted', 'quoted', 'converted', 'closed'])
      .withMessage('Invalid status'),
    body('adminNotes').optional().trim().isLength({ max: 1000 }),
    body('assignedTo').optional().isMongoId().withMessage('Invalid admin ID'),
    body('priority').optional().isIn(['low', 'medium', 'high']),
  ],

  // Quotation validators
  createQuotation: [
    body('customer.name')
      .trim()
      .notEmpty()
      .withMessage('Customer name is required'),
    body('customer.email')
      .trim()
      .notEmpty()
      .withMessage('Customer email is required')
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail(),
    body('customer.phone').optional().trim(),
    body('customer.company').optional().trim(),
    body('items')
      .isArray({ min: 1 })
      .withMessage('At least one item is required'),
    body('items.*.productName')
      .trim()
      .notEmpty()
      .withMessage('Product name is required for each item'),
    body('items.*.quantity')
      .isInt({ min: 1 })
      .withMessage('Quantity must be at least 1'),
    body('items.*.unitPrice')
      .isNumeric()
      .isFloat({ min: 0 })
      .withMessage('Unit price must be a positive number'),
    body('items.*.currency')
      .optional()
      .isIn(['USD', 'CNY', 'NPR', 'EUR', 'GBP']),
    body('shippingCost')
      .optional()
      .isFloat({ min: 0 }),
    body('tax')
      .optional()
      .isFloat({ min: 0 }),
    body('discount')
      .optional()
      .isFloat({ min: 0 }),
    body('paymentTerms').optional().trim(),
    body('validityDays').optional().isInt({ min: 1, max: 365 }),
    body('notes').optional().trim().isLength({ max: 1000 }),
  ],
  updateQuotationStatus: [
    param('id').isMongoId().withMessage('Invalid quotation ID'),
    body('status')
      .isIn(['draft', 'sent', 'accepted', 'rejected', 'expired'])
      .withMessage('Invalid status'),
  ],

  // Contact validators
  createContact: [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required')
      .isLength({ max: 100 }),
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail(),
    body('phone').optional().trim(),
    body('company').optional().trim(),
    body('subject')
      .trim()
      .notEmpty()
      .withMessage('Subject is required')
      .isLength({ max: 200 }),
    body('message')
      .trim()
      .notEmpty()
      .withMessage('Message is required')
      .isLength({ max: 2000 }),
    body('category').optional().trim(),
    body('priority').optional().isIn(['low', 'medium', 'high']),
    body('source').optional().isIn(['website', 'whatsapp', 'email', 'phone']),
  ],
  updateContactStatus: [
    param('id').isMongoId().withMessage('Invalid contact ID'),
    body('status')
      .isIn(['new', 'contacted', 'resolved', 'closed'])
      .withMessage('Invalid status'),
  ],

  // Query validators
  pagination: [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('sort').optional().trim(),
    query('fields').optional().trim(),
    query('search').optional().trim(),
  ],
};

module.exports = { validators, handleValidationErrors };
