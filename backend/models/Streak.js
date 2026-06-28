import mongoose from 'mongoose';

const streakSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  currentStreak: { type: Number, default: 0 },
  bestStreak: { type: Number, default: 0 },
  lastActivityDate: { type: Date },
  streakHistory: [{
    date: Date,
    action: String
  }]
});

const Streak = mongoose.model('Streak', streakSchema);
export default Streak;
