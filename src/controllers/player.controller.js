import Player from '../models/Player.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../middlewares/asyncHandler.js';

const validateCreatePlayer = (body) => {
  const { name, email, country } = body;
  if (!name || typeof name !== 'string' || name.trim() === '') {
    throw new ApiError(400, 'Name is required and must be a non-empty string');
  }
  if (!email || typeof email !== 'string' || email.trim() === '') {
    throw new ApiError(400, 'Email is required');
  }
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  if (!emailRegex.test(email)) {
    throw new ApiError(400, 'Please fill a valid email address');
  }
  if (!country || typeof country !== 'string' || country.trim() === '') {
    throw new ApiError(400, 'Country is required and must be a non-empty string');
  }
};

export const createPlayer = asyncHandler(async (req, res, next) => {
  validateCreatePlayer(req.body);
  const { name, email, country } = req.body;
  const player = await Player.create({ name, email, country });
  res.status(201).json(new ApiResponse(201, player, 'Player created successfully'));
});
