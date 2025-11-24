const { body, validationResult } = require('express-validator');

// Validation error handler
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

// User validation rules
exports.signupValidation = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('phone')
    .trim()
    .matches(/^(\+254|0)[17]\d{8}$/)
    .withMessage('Please provide a valid Kenyan phone number'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('ageGroup')
    .isIn(['13-17', '18-24', '25+'])
    .withMessage('Please provide a valid age group'),
  body('interests')
    .isArray({ min: 3 })
    .withMessage('Please select at least 3 interests')
];

exports.loginValidation = [
  body('identifier')
    .trim()
    .notEmpty()
    .withMessage('Please provide email, phone, or username'),
  body('password')
    .notEmpty()
    .withMessage('Please provide a password')
];

// Post validation rules
exports.postValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 120 })
    .withMessage('Title must be between 1 and 120 characters'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Content must be between 1 and 5000 characters'),
  body('zone')
    .notEmpty()
    .withMessage('Please select a zone'),
  body('type')
    .isIn(['discussion', 'poll'])
    .withMessage('Type must be either discussion or poll')
];

// Comment validation rules
exports.commentValidation = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters')
];

// Zone validation rules
exports.zoneValidation = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Zone name must be between 3 and 50 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters')
];
