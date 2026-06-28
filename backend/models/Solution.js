import mongoose from 'mongoose';

const solutionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  submissionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Submission',
    required: true
  },
  challengeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Challenge',
    required: true,
    index: true
  },
  code: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  explanation: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  visibility: {
    type: String,
    enum: ['public', 'anonymous'],
    default: 'public'
  },
  solutionPattern: {
    type: String,
    enum: ['optimized', 'beginner-friendly', 'creative', 'robust'],
    default: 'optimized'
  },
  upvotes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  downvotes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  voteCount: {
    type: Number,
    default: 0
  },
  qualityScore: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate voteCount before saving
solutionSchema.pre('save', function(next) {
  this.voteCount = this.upvotes.length - this.downvotes.length;
  next();
});

// Index for discovery
solutionSchema.index({ challengeId: 1, voteCount: -1 });
solutionSchema.index({ tags: 1 });

const Solution = mongoose.model('Solution', solutionSchema);

export default Solution;
