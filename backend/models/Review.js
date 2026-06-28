import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  reviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  submissionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Submission',
    required: true,
    index: true
  },
  comments: [{
    line: Number,
    text: String,
    type: { type: String, enum: ['suggestion', 'issue', 'praise'], default: 'suggestion' }
  }],
  overallFeedback: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  helpfulnessVotes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  helpfulnessCount: {
    type: Number,
    default: 0
  },
  isExpertReview: {
    type: Boolean,
    default: false
  },
  threadedDiscussions: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    message: String,
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

reviewSchema.pre('save', function(next) {
  this.helpfulnessCount = this.helpfulnessVotes.length;
  next();
});

const Review = mongoose.model('Review', reviewSchema);

export default Review;
