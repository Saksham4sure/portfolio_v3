import { env } from '../config/env.js';

export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let isOperational = Boolean(err.isOperational);

  if (err.name === 'ValidationError') {
    statusCode = 400;
    isOperational = true;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    isOperational = true;
    message = `Invalid ${err.path}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    isOperational = true;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `Duplicate value for ${field}`;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    isOperational = true;
    message = 'Session expired or invalid. Please sign in again.';
  } else if (err.name === 'MulterError') {
    isOperational = true;
    if (err.code === 'LIMIT_FILE_SIZE') {
      statusCode = 413;
      message = 'Image exceeds the 5 MB upload limit';
    } else {
      statusCode = 400;
      message = err.message || 'Invalid file upload';
    }
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    isOperational = true;
    message = 'Invalid JSON request body';
  }

  if (statusCode >= 500 && !isOperational) {
    console.error('Unhandled server error:', err);
    if (env.isProd) {
      message = 'Internal server error';
    }
  }

  const payload = {
    success: false,
    message,
  };

  if (!env.isProd && err.stack) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}
