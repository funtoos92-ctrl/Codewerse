import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  icon: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['skill', 'improvement', 'volume', 'language'],
    required: true
  },
  criteria: {
    metric: String,     // e.g., 'securityScore', 'submissionsCount', 'streak'
    condition: String,  // e.g., '>=', '=='
    value: Number,
    count: Number       // e.g., needs to achieve this score 'count' times
  }
});

const Badge = mongoose.model('Badge', badgeSchema);
export default Badge;
