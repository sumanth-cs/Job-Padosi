import { config } from '../config/env.js';

// Not Found middleware
export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Error handling middleware
export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  const message = err.message || 'Server Error';

  // Log error to console
  console.error({
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    error: message,
    stack: config.nodeEnv === 'production' ? undefined : err.stack,
  });

  res.status(statusCode).json({
    message,
    stack: config.nodeEnv === 'production' ? undefined : err.stack,
  });
};