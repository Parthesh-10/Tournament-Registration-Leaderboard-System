import mongoose from 'mongoose';
import Tournament from '../models/Tournament.js';
import Player from '../models/Player.js';
import Registration from '../models/Registration.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../middlewares/asyncHandler.js';

// Shared helper function to compute ranked list
export const computeRankedList = async (tournamentId) => {
  const registrations = await Registration.find({ tournament: tournamentId })
    .sort({ score: -1 })
    .populate('player', 'name country');

  const rankedList = [];
  let currentRank = 1;

  for (let i = 0; i < registrations.length; i++) {
    const reg = registrations[i];
    if (i > 0 && reg.score === registrations[i - 1].score) {
      // shares rank with previous player
    } else {
      currentRank = i + 1; // standard competition ranking (1224 style)
    }

    rankedList.push({
      rank: currentRank,
      player: reg.player ? { name: reg.player.name, country: reg.player.country } : null,
      score: reg.score,
      playerId: reg.player ? reg.player._id.toString() : null
    });
  }

  return rankedList;
};

export const getLeaderboard = asyncHandler(async (req, res, next) => {
  const { id: tournamentId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(tournamentId)) {
    throw new ApiError(404, 'Tournament not found');
  }

  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) {
    throw new ApiError(404, 'Tournament not found');
  }

  const rankedList = await computeRankedList(tournamentId);

  // Map to excludeplayerId from the final response
  const responseData = rankedList.map(({ rank, player, score }) => ({
    rank,
    player,
    score
  }));

  res.status(200).json(new ApiResponse(200, responseData, 'Leaderboard fetched successfully'));
});

export const getPlayerRank = asyncHandler(async (req, res, next) => {
  const { id: tournamentId, playerId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(tournamentId)) {
    throw new ApiError(404, 'Tournament not found');
  }

  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) {
    throw new ApiError(404, 'Tournament not found');
  }

  if (!mongoose.Types.ObjectId.isValid(playerId)) {
    throw new ApiError(404, 'Player not found');
  }

  const player = await Player.findById(playerId);
  if (!player) {
    throw new ApiError(404, 'Player not found');
  }

  const registration = await Registration.findOne({
    tournament: tournamentId,
    player: playerId
  });

  if (!registration) {
    throw new ApiError(404, 'Player not registered for this tournament');
  }

  const rankedList = await computeRankedList(tournamentId);
  const playerRankObj = rankedList.find(item => item.playerId === playerId);

  if (!playerRankObj) {
    throw new ApiError(404, 'Player not registered for this tournament');
  }

  res.status(200).json(
    new ApiResponse(
      200,
      {
        rank: playerRankObj.rank,
        score: playerRankObj.score
      },
      'Player rank fetched successfully'
    )
  );
});
