const asyncHandler = require('express-async-handler');
const Contact = require('../models/Contact');

// @desc    Create contact form submission
// @route   POST /api/contacts
// @access  Public
exports.createContact = asyncHandler(async (req, res, next) => {
  // Add IP address and user agent
  req.body.ipAddress = req.ip;
  req.body.userAgent = req.get('User-Agent');

  const contact = await Contact.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Message sent successfully',
    data: contact,
  });
});

// @desc    Get all contact submissions
// @route   GET /api/contacts
// @access  Private/Admin
exports.getContacts = asyncHandler(async (req, res, next) => {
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
  query = Contact.find(JSON.parse(queryStr)).populate(
    'assignedTo',
    'name email'
  );

  // Search
  if (req.query.search) {
    query = Contact.find({
      $or: [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
        { subject: { $regex: req.query.search, $options: 'i' } },
      ],
    }).populate('assignedTo', 'name email');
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
  const total = await Contact.countDocuments(JSON.parse(queryStr));

  query = query.skip(startIndex).limit(limit);

  const contacts = await query;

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
    count: contacts.length,
    pagination,
    data: contacts,
  });
});

// @desc    Get single contact
// @route   GET /api/contacts/:id
// @access  Private/Admin
exports.getContact = asyncHandler(async (req, res, next) => {
  const contact = await Contact.findById(req.params.id).populate(
    'assignedTo',
    'name email'
  );

  if (!contact) {
    return res.status(404).json({
      success: false,
      message: `Contact not found with id of ${req.params.id}`,
    });
  }

  res.status(200).json({
    success: true,
    data: contact,
  });
});

// @desc    Update contact status
// @route   PUT /api/contacts/:id
// @access  Private/Admin
exports.updateContact = asyncHandler(async (req, res, next) => {
  let contact = await Contact.findById(req.params.id);

  if (!contact) {
    return res.status(404).json({
      success: false,
      message: `Contact not found with id of ${req.params.id}`,
    });
  }

  contact = await Contact.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('assignedTo', 'name email');

  res.status(200).json({
    success: true,
    data: contact,
  });
});

// @desc    Delete contact
// @route   DELETE /api/contacts/:id
// @access  Private/Admin
exports.deleteContact = asyncHandler(async (req, res, next) => {
  const contact = await Contact.findById(req.params.id);

  if (!contact) {
    return res.status(404).json({
      success: false,
      message: `Contact not found with id of ${req.params.id}`,
    });
  }

  await contact.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Get contact statistics
// @route   GET /api/contacts/stats
// @access  Private/Admin
exports.getContactStats = asyncHandler(async (req, res, next) => {
  const stats = await Contact.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const total = await Contact.countDocuments();

  res.status(200).json({
    success: true,
    total,
    data: stats,
  });
});
