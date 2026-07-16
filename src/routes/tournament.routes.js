import express from 'express';
import { createTournament } from '../controllers/tournament.controller.js';
import { registerPlayer, submitScore } from '../controllers/registration.controller.js';
import { getLeaderboard, getPlayerRank } from '../controllers/leaderboard.controller.js';

const router = express.Router();

router.post('/', createTournament);
router.post('/:id/register', registerPlayer);
router.post('/:id/score', submitScore);
router.get('/:id/leaderboard', getLeaderboard);
router.get('/:id/player/:playerId', getPlayerRank);

export default router;
