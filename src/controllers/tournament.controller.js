import Tournament from '../models/Tournament.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../middlewares/asyncHandler.js';

const validateCreateTournament = (body) => {
  const { name, maxPlayers } = body;
  if (!name || typeof name !== 'string' || name.trim() === '') {
    throw new ApiError(400, 'Tournament name is required and must be a non-empty string');
  }
  if (maxPlayers === undefined || maxPlayers === null) {
    throw new ApiError(400, 'maxPlayers is required');
  }
  const parsedMaxPlayers = Number(maxPlayers);
  if (isNaN(parsedMaxPlayers) || parsedMaxPlayers <= 0 || !Number.isInteger(parsedMaxPlayers)) {
    throw new ApiError(400, 'maxPlayers must be an integer greater than 0');
  }
};

export const createTournament = asyncHandler(async (req, res, next) => {
  validateCreateTournament(req.body);
  const { name, maxPlayers } = req.body;
  const tournament = await Tournament.create({ name, maxPlayers: Number(maxPlayers) });
  res.status(201).json(new ApiResponse(201, tournament, 'Tournament created successfully'));
});
