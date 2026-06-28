import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  code: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true,
    enum: [
      'javascript', 'typescript', 'python', 'java', 'cpp', 'csharp', 
      'go', 'rust', 'php', 'ruby', 'swift', 'kotlin', 'sql', 'r', 
      'perl', 'haskell', 'scala', 'lua'
    ],
    default: 'javascript'
  },
  interviewMode: {
    type: Boolean,
    default: false
  },
  
  // Static Analysis Results
  staticAnalysis: {
    nestedLoops: { type: Number, default: 0 },
    consoleLogs: { type: Number, default: 0 },
    longFunctions: { type: Number, default: 0 },
    securityRisks: [String],
    poorVariableNames: { type: Number, default: 0 },
    missingErrorHandling: { type: Boolean, default: false },
    complexityScore: { type: Number, default: 0 }
  },
  
  // AI Evaluation Results
  aiEvaluation: {
    codeQuality: {
      score: { type: Number, min: 0, max: 100 },
      feedback: String
    },
    timeComplexity: {
      score: { type: Number, min: 0, max: 100 },
      analysis: String,
      bigO: String
    },
    spaceComplexity: {
      score: { type: Number, min: 0, max: 100 },
      analysis: String,
      bigO: String
    },
    security: {
      score: { type: Number, min: 0, max: 100 },
      issues: [String],
      recommendations: [String]
    },
    readability: {
      score: { type: Number, min: 0, max: 100 },
      feedback: String
    },
    improvements: [String],
    interviewQuestions: [String],
    // Phase 4 Extensions
    annotations: [{
      line: Number,
      severity: { type: String, enum: ['red', 'yellow', 'green'] },
      message: String,
      suggestion: String
    }],
    aiRewrittenCode: String,
    feedbackSections: {
      whatYouDidWell: [String],
      whatNeedsWork: [String],
      quickWins: [String]
    }
  },
  
  // DevScore Calculation
  devScore: {
    overall: { type: Number, min: 0, max: 100 },
    breakdown: {
      codeQuality: Number,
      timeComplexity: Number,
      spaceComplexity: Number,
      security: Number,
      readability: Number,
      staticPenalty: Number
    }
  },
  
  // Metadata
  submittedAt: {
    type: Date,
    default: Date.now
  },
  evaluationTime: {
    type: Number // milliseconds
  },
  shareHash: {
    type: String,
    unique: true,
    sparse: true
  },
  isPublic: {
    type: Boolean,
    default: false
  }
});

// Index for efficient queries
submissionSchema.index({ userId: 1, submittedAt: -1 });

// Virtual for skill categories
submissionSchema.virtual('skillBreakdown').get(function() {
  const aiEval = this.aiEvaluation;
  return {
    performance: Math.round((aiEval.timeComplexity.score + aiEval.spaceComplexity.score) / 2),
    security: aiEval.security.score,
    quality: aiEval.codeQuality.score,
    readability: aiEval.readability.score
  };
});

submissionSchema.set('toJSON', { virtuals: true });

const Submission = mongoose.model('Submission', submissionSchema);

export default Submission;
