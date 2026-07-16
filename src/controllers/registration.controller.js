import mongoose from 'mongoose';
import Tournament from '../models/Tournament.js';
import Player from '../models/Player.js';
import Registration from '../models/Registration.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../middlewares/asyncHandler.js';

const validateScoreSubmission = (body) => {
  const { playerId, score } = body;
  if (!playerId) {
    throw new ApiError(400, 'playerId is required');
  }
  if (!mongoose.Types.ObjectId.isValid(playerId)) {
    throw new ApiError(400, 'Invalid player ID format');
  }
  if (score === undefined || score === null) {
    throw new ApiError(400, 'score is required');
  }
  const parsedScore = Number(score);
  if (isNaN(parsedScore) || parsedScore < 0) {
    throw new ApiError(400, 'Score must be a number greater than or equal to 0');
  }
};

export const registerPlayer = asyncHandler(async (req, res, next) => {
  const { id: tournamentId } = req.params;
  const { playerId } = req.body;

  if (!mongoose.Types.ObjectId.isValid(tournamentId)) {
    throw new ApiError(404, 'Tournament not found');
  }

  if (!playerId) {
    throw new ApiError(400, 'playerId is required');
  }

  if (!mongoose.Types.ObjectId.isValid(playerId)) {
    throw new ApiError(404, 'Player not found');
  }

  // Find Tournament
  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) {
    throw new ApiError(404, 'Tournament not found');
  }

  // Find Player
  const player = await Player.findById(playerId);
  if (!player) {
    throw new ApiError(404, 'Player not found');
  }

  // Count current registrations
  const currentCount = await Registration.countDocuments({ tournament: tournamentId });
  if (currentCount >= tournament.maxPlayers) {
    throw new ApiError(400, 'Tournament is full');
  }

  // Create registration (unique index will handle duplicate registration naturally throwing E11000)
  const registration = await Registration.create({
    tournament: tournamentId,
    player: playerId
  });

  res.status(201).json(new ApiResponse(201, registration, 'Player registered to tournament successfully'));
});

export const submitScore = asyncHandler(async (req, res, next) => {
  const { id: tournamentId } = req.params;
  validateScoreSubmission(req.body);
  const { playerId, score } = req.body;

  if (!mongoose.Types.ObjectId.isValid(tournamentId)) {
    throw new ApiError(404, 'Tournament not found');
  }

  const registration = await Registration.findOne({
    tournament: tournamentId,
    player: playerId
  });

  if (!registration) {
    throw new ApiError(403, 'Player is not registered for this tournament');
  }

  const updatedRegistration = await Registration.findOneAndUpdate(
    { tournament: tournamentId, player: playerId },
    { score: Number(score) },
    { new: true, runValidators: true, upsert: false }
  );

  res.status(200).json(new ApiResponse(200, updatedRegistration, 'Score submitted successfully'));
});
