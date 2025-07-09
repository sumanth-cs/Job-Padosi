import { logger } from '../config/logger.js';

// Centralized error handling middleware
export const errorHandler = (err, req, res, next) => {
  // Log the error
  logger.error(err.message, { stack: err.stack });

  // Handle specific errors
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Handle validation errors (e.g., from express-validator)
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation failed',
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }

  // Handle MongoDB duplicate key errors
  if (err.code === 11000) {
    return res.status(400).json({
      message: 'Duplicate key error',
      field: Object.keys(err.keyValue)[0],
    });
  }

  // Send error response
  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};