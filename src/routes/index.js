import express from 'express';
import playerRouter from './player.routes.js';
import tournamentRouter from './tournament.routes.js';

const   router = express.Router();

// Health Check
router.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is healthy' });
});

router.use('/players', playerRouter);
router.use('/tournaments', tournamentRouter);

export default router;
