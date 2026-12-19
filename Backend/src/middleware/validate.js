const { body, param, query } = require('express-validator');

// Registration validation
exports.validateRegister = [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 50 })
    .withMessage('Name cannot exceed 50 characters'),
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
];

// Login validation
exports.validateLogin = [
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Task validation
exports.validateTask = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 120 })
    .withMessage('Title cannot exceed 120 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('dueDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Invalid date format'),
  body('tags')
    .optional()
    .isArray({ max: 5 })
    .withMessage('Cannot have more than 5 tags')
    .custom((tags) => tags.every(tag => typeof tag === 'string'))
    .withMessage('Tags must be strings')
    .custom((tags) => tags.every(tag => tag.trim().length <= 20))
    .withMessage('Tag cannot exceed 20 characters')
];

// Task update validation (partial)
exports.validateTaskUpdate = [
  body('title')
    .optional()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Title cannot exceed 120 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('dueDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Invalid date format'),
  body('status')
    .optional()
    .isIn(['pending', 'completed'])
    .withMessage('Status must be pending or completed')
  ,
  body('tags')
    .optional()
    .isArray({ max: 5 })
    .withMessage('Cannot have more than 5 tags')
    .custom((tags) => tags.every(tag => typeof tag === 'string'))
    .withMessage('Tags must be strings')
    .custom((tags) => tags.every(tag => tag.trim().length <= 20))
    .withMessage('Tag cannot exceed 20 characters')
];

// User update validation
exports.validateUserUpdate = [
  body('name')
    .optional()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ max: 50 })
    .withMessage('Name cannot exceed 50 characters'),
  body('email')
    .optional()
    .notEmpty()
    .withMessage('Email cannot be empty')
    .isEmail()
    .withMessage('Please provide a valid email')
];

// Password change validation
exports.validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters')
    .custom((newPass, { req }) => newPass !== req.body.currentPassword)
    .withMessage('New password cannot be the same as current password')
];

// Task ID validation
exports.validateTaskId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid task ID')
];

// Tag validation
exports.validateTag = [
  param('tag')
    .trim()
    .toLowerCase()
    .isLength({ max: 20 })
    .withMessage('Tag cannot exceed 20 characters')
    .matches(/^[a-z0-9]+$/)
    .withMessage('Tag can only contain lowercase letters and numbers')
];