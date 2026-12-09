const asyncHandler = require('express-async-handler');
const Inquiry = require('../models/Inquiry');
const Product = require('../models/Product');

// @desc    Create customer inquiry
// @route   POST /api/inquiries
// @access  Public
exports.createInquiry = asyncHandler(async (req, res, next) => {
  // Add IP address and user agent
  req.body.ipAddress = req.ip;
  req.body.userAgent = req.get('User-Agent');

  const inquiry = await Inquiry.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Inquiry submitted successfully',
    data: inquiry,
  });
});

// @desc    Get all inquiries
// @route   GET /api/inquiries
// @access  Private/Admin
exports.getInquiries = asyncHandler(async (req, res, next) => {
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
  query = Inquiry.find(JSON.parse(queryStr))
    .populate('assignedTo', 'name email')
    .populate('product', 'name slug');

  // Search
  if (req.query.search) {
    query = Inquiry.find({
      $or: [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
        { company: { $regex: req.query.search, $options: 'i' } },
      ],
    }).populate('assignedTo', 'name email').populate('product', 'name slug');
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
  const total = await Inquiry.countDocuments(JSON.parse(queryStr));

  query = query.skip(startIndex).limit(limit);

  const inquiries = await query;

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
    count: inquiries.length,
    pagination,
    data: inquiries,
  });
});

// @desc    Get single inquiry
// @route   GET /api/inquiries/:id
// @access  Private/Admin
exports.getInquiry = asyncHandler(async (req, res, next) => {
  const inquiry = await Inquiry.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('product', 'name slug');

  if (!inquiry) {
    return res.status(404).json({
      success: false,
      message: `Inquiry not found with id of ${req.params.id}`,
    });
  }

  res.status(200).json({
    success: true,
    data: inquiry,
  });
});

// @desc    Update inquiry status
// @route   PUT /api/inquiries/:id
// @access  Private/Admin
exports.updateInquiry = asyncHandler(async (req, res, next) => {
  let inquiry = await Inquiry.findById(req.params.id);

  if (!inquiry) {
    return res.status(404).json({
      success: false,
      message: `Inquiry not found with id of ${req.params.id}`,
    });
  }

  inquiry = await Inquiry.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('assignedTo', 'name email').populate('product', 'name slug');

  res.status(200).json({
    success: true,
    data: inquiry,
  });
});

// @desc    Delete inquiry
// @route   DELETE /api/inquiries/:id
// @access  Private/Admin
exports.deleteInquiry = asyncHandler(async (req, res, next) => {
  const inquiry = await Inquiry.findById(req.params.id);

  if (!inquiry) {
    return res.status(404).json({
      success: false,
      message: `Inquiry not found with id of ${req.params.id}`,
    });
  }

  await inquiry.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Get inquiry statistics
// @route   GET /api/inquiries/stats
// @access  Private/Admin
exports.getInquiryStats = asyncHandler(async (req, res, next) => {
  const stats = await Inquiry.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const total = await Inquiry.countDocuments();

  res.status(200).json({
    success: true,
    total,
    data: stats,
  });
});
