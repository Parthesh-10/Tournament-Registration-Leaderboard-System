import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: [true, 'Tournament ID is required']
    },
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: [true, 'Player ID is required']
    },
    score: {
      type: Number,
      default: 0,
      min: [0, 'Score cannot be negative']
    }
  },
  {
    timestamps: true
  }
);

// Compound unique index
registrationSchema.index({ tournament: 1, player: 1 }, { unique: true });

const Registration = mongoose.model('Registration', registrationSchema);

export default Registration;
