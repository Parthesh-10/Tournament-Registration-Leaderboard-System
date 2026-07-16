import ApiError from '../utils/ApiError.js';

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log for development
  console.error(err);

  // Mongoose bad ObjectId (CastError)
  if (err.name === 'CastError') {
    const message = `Resource not found with id of ${err.value}`;
    error = new ApiError(404, message);
  }

  // Mongoose duplicate key (Mongo code 11000)
  if (err.code === 11000) {
    let message = 'Duplicate field value entered';
    // Better messages depending on the index or fields
    const keyPattern = err.keyPattern || {};
    if (keyPattern.email) {
      message = 'Email already exists';
    } else if (keyPattern.tournament && keyPattern.player) {
      message = 'Player is already registered for this tournament';
    }
    error = new ApiError(409, message);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = new ApiError(400, message);
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Server Error';

  res.status(statusCode).json({
    success: false,
    message
  });
};

export default errorHandler;
