const asyncHandler = require('express-async-handler');
const Quotation = require('../models/Quotation');
const Inquiry = require('../models/Inquiry');

// @desc    Create quotation
// @route   POST /api/quotations
// @access  Private/Admin
exports.createQuotation = asyncHandler(async (req, res, next) => {
  // Add createdBy from authenticated user
  req.body.createdBy = req.user.id;

  // Calculate item totals
  if (req.body.items) {
    req.body.items = req.body.items.map((item) => ({
      ...item,
      totalPrice: item.quantity * item.unitPrice,
    }));
  }

  const quotation = await Quotation.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Quotation created successfully',
    data: quotation,
  });
});

// @desc    Get all quotations
// @route   GET /api/quotations
// @access  Private/Admin
exports.getQuotations = asyncHandler(async (req, res, next) => {
  let query;

  // Copy req.query
  const reqQuery = { ...req.query };

  // Fields to exclude
  const removeFields = ['select', 'sort', 'page', 'limit', 'search'];

  removeFields.forEach((param) => delete reqQuery[param]);

  // Create query string
  let queryStr = JSON.stringify(reqQuery);

  // Create operators ($gt, $gte, etc)
  queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, (match) => `$${match}`);

  // Finding resource
  query = Quotation.find(JSON.parse(queryStr))
    .populate('createdBy', 'name email')
    .populate('customer', 'name email');

  // Search
  if (req.query.search) {
    query = Quotation.find({
      $or: [
        { quotationNumber: { $regex: req.query.search, $options: 'i' } },
        { 'customer.name': { $regex: req.query.search, $options: 'i' } },
        { 'customer.email': { $regex: req.query.search, $options: 'i' } },
      ],
    }).populate('createdBy', 'name email').populate('customer', 'name email');
  }

  // Select fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ');
    query = query.select(fields);
  }

  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Quotation.countDocuments(JSON.parse(queryStr));

  query = query.skip(startIndex).limit(limit);

  const quotations = await query;

  // Pagination result
  const pagination = {};

  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit,
    };
  }

  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit,
    };
  }

  res.status(200).json({
    success: true,
    count: quotations.length,
    pagination,
    data: quotations,
  });
});

// @desc    Get single quotation
// @route   GET /api/quotations/:id
// @access  Private/Admin
exports.getQuotation = asyncHandler(async (req, res, next) => {
  const quotation = await Quotation.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('inquiry', 'name email message');

  if (!quotation) {
    return res.status(404).json({
      success: false,
      message: `Quotation not found with id of ${req.params.id}`,
    });
  }

  res.status(200).json({
    success: true,
    data: quotation,
  });
});

// @desc    Update quotation status
// @route   PUT /api/quotations/:id
// @access  Private/Admin
exports.updateQuotation = asyncHandler(async (req, res, next) => {
  let quotation = await Quotation.findById(req.params.id);

  if (!quotation) {
    return res.status(404).json({
      success: false,
      message: `Quotation not found with id of ${req.params.id}`,
    });
  }

  // Handle status-specific timestamps
  if (req.body.status === 'sent' && !quotation.sentAt) {
    req.body.sentAt = new Date();
  }
  if (req.body.status === 'accepted' && !quotation.acceptedAt) {
    req.body.acceptedAt = new Date();
  }

  quotation = await Quotation.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('createdBy', 'name email').populate('inquiry', 'name email');

  res.status(200).json({
    success: true,
    data: quotation,
  });
});

// @desc    Delete quotation
// @route   DELETE /api/quotations/:id
// @access  Private/Admin
exports.deleteQuotation = asyncHandler(async (req, res, next) => {
  const quotation = await Quotation.findById(req.params.id);

  if (!quotation) {
    return res.status(404).json({
      success: false,
      message: `Quotation not found with id of ${req.params.id}`,
    });
  }

  await quotation.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Get quotation statistics
// @route   GET /api/quotations/stats
// @access  Private/Admin
exports.getQuotationStats = asyncHandler(async (req, res, next) => {
  const stats = await Quotation.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$grandTotal' },
      },
    },
  ]);

  const totalQuotations = await Quotation.countDocuments();
  const totalRevenue = await Quotation.aggregate([
    { $match: { status: 'accepted' } },
    { $group: { _id: null, total: { $sum: '$grandTotal' } } },
  ]);

  res.status(200).json({
    success: true,
    totalQuotations,
    totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
    data: stats,
  });
});
