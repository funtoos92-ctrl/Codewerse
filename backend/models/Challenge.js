import mongoose from 'mongoose';

const challengeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  category: { 
    type: String, 
    enum: ['Arrays', 'Strings', 'Recursion', 'Sorting', 'Searching', 'DP', 'Graphs', 'Trees'],
    required: true
  },
  description: { type: String, required: true },
  examples: [{
    input: String,
    output: String,
    explanation: String
  }],
  constraints: [String],
  timeComplexity: String,
  spaceComplexity: String,
  starterCode: {
    javascript: String,
    python: String,
    cpp: String
  },
  hints: [{
    order: Number,
    content: String
  }],
  createdAt: { type: Date, default: Date.now }
});

const Challenge = mongoose.model('Challenge', challengeSchema);
export default Challenge;
