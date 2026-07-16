import mongoose from 'mongoose';

const tournamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tournament name is required'],
      trim: true
    },
    maxPlayers: {
      type: Number,
      required: [true, 'Max players is required'],
      min: [1, 'Max players must be at least 1']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }
);

const Tournament = mongoose.model('Tournament', tournamentSchema);

export default Tournament;
