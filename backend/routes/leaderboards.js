import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import User from '../models/User.js';
import Submission from '../models/Submission.js';

const router = express.Router();

/**
 * @route   GET /api/leaderboards
 * @desc    Get global rankings
 */
router.get('/', async (req, res) => {
  try {
    const { timeFrame = 'all-time', language, category } = req.query;

    let match = {};
    if (language) match['preferences.languages'] = language;
    
    // In a real app, you'd use a scheduled job to update these stats
    // For now, we'll query directly
    const topUsers = await User.find(match)
      .sort({ 'stats.averageDevScore': -1, karmaPoints: -1 })
      .limit(50)
      .select('name profilePicture level karmaPoints stats');

    res.json({ success: true, topUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/leaderboards/climb
 * @desc    Get user's progress in ranking
 */
router.get('/climb', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('stats karmaPoints name');
    
    // Simple calculation for next rank
    const currentScore = user.stats?.averageDevScore || 0;
    const nextRankScore = Math.ceil(currentScore / 10) * 10 + 10;
    const progress = (currentScore % 10) * 10;

    res.json({
      success: true,
      data: {
        currentScore,
        nextRankScore,
        progress,
        rank: user.stats?.rank || 'Unranked'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/leaderboards/hall-of-fame
 * @desc    Get legendary users
 */
router.get('/hall-of-fame', async (req, res) => {
  try {
    // Legends are users with 85+ score and high karma
    const legends = await User.find({
      'stats.averageDevScore': { $gte: 85 }
    })
      .sort({ karmaPoints: -1, 'stats.totalSolutions': -1 })
      .limit(10)
      .select('name profilePicture level karmaPoints stats joinedAt');

    res.json({ success: true, legends });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
