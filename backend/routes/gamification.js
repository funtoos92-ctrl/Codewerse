import express from 'express';
import Challenge from '../models/Challenge.js';
import Streak from '../models/Streak.js';
import Badge from '../models/Badge.js';
import Notification from '../models/Notification.js';
import { handleChallengeCompletion } from '../services/gamificationService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// GET Daily Challenges
router.get('/challenges/daily', authMiddleware, async (req, res) => {
  try {
    // Simple logic: Fetch a random challenge or base it on date
    const count = await Challenge.countDocuments();
    const random = Math.floor(Math.random() * count);
    const challenge = await Challenge.findOne().skip(random);
    
    // In a real product, we would personalize based on weakest skills or keep one challenge per day
    res.json({ success: true, data: challenge });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST Submit Challenge Solution
router.post('/challenges/:id/submit', authMiddleware, async (req, res) => {
  try {
    // Evaluation logic goes here (mocking success for gamification)
    const passed = true; // Assuming AI evaluation passes
    
    if (passed) {
      const streak = await handleChallengeCompletion(req.userId);
      res.json({ success: true, message: 'Challenge passed!', streak });
    } else {
      res.json({ success: false, message: 'Tests failed. Keep trying!' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET Streak
router.get('/streak', authMiddleware, async (req, res) => {
  try {
    const streak = await Streak.findOne({ userId: req.userId });
    res.json({ success: true, data: streak });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET Badges (All and User's earned)
router.get('/badges', authMiddleware, async (req, res) => {
  try {
    const allBadges = await Badge.find();
    
    // User already populated with earnedBadges from auth ideally or we fetch
    const User = (await import('../models/User.js')).default;
    const user = await User.findById(req.userId).populate('earnedBadges.badgeId');
    
    res.json({ 
      success: true, 
      data: { 
        allBadges, 
        earned: user.earnedBadges 
      } 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET Notifications
router.get('/notifications', authMiddleware, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST Mark Notifications as Read
router.post('/notifications/read', authMiddleware, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.userId, read: false },
      { $set: { read: true } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
