import express from 'express';
import { body, validationResult } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
import Solution from '../models/Solution.js';
import Review from '../models/Review.js';
import Submission from '../models/Submission.js';
import User from '../models/User.js';

const router = express.Router();

/**
 * @route   POST /api/community/share
 * @desc    Share a solution with the community
 */
router.post('/share', authMiddleware, [
  body('submissionId').notEmpty().withMessage('Submission ID is required'),
  body('title').notEmpty().withMessage('Title is required'),
  body('visibility').isIn(['public', 'anonymous']).withMessage('Invalid visibility')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { submissionId, title, explanation, tags, visibility, solutionPattern } = req.body;

    const submission = await Submission.findById(submissionId);
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });
    if (submission.userId.toString() !== req.userId) return res.status(403).json({ success: false, message: 'Unauthorized' });

    const solution = new Solution({
      userId: req.userId,
      submissionId,
      challengeId: submission.challengeId || '65c12345678901234567890a', // Fallback or extract from context
      code: submission.code,
      language: submission.language,
      title,
      explanation,
      tags,
      visibility,
      solutionPattern,
      qualityScore: submission.devScore.overall
    });

    await solution.save();

    // Reward user with karma points
    await User.findByIdAndUpdate(req.userId, { 
      $inc: { 'karmaPoints': 10, 'stats.totalSolutions': 1 } 
    });

    res.json({ success: true, solution });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/community/solutions/:challengeId
 * @desc    Get solutions for a challenge
 */
router.get('/solutions/:challengeId', authMiddleware, async (req, res) => {
  try {
    const { challengeId } = req.params;
    const { sort = 'votes', filter = '' } = req.query;

    let query = { challengeId };
    if (filter) query.solutionPattern = filter;

    let sortObj = { voteCount: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };
    if (sort === 'quality') sortObj = { qualityScore: -1 };

    const solutions = await Solution.find(query)
      .sort(sortObj)
      .populate('userId', 'name profilePicture level')
      .limit(20);

    // Get community average score
    const allSolutions = await Solution.find({ challengeId });
    const communityAverage = allSolutions.length > 0 
      ? Math.round(allSolutions.reduce((sum, s) => sum + s.qualityScore, 0) / allSolutions.length)
      : 0;

    res.json({ 
      success: true, 
      data: {
        solutions,
        communityAverage
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/community/solutions/:id/vote
 * @desc    Upvote/Downvote a solution
 */
router.post('/solutions/:id/vote', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body; // 'up' or 'down'

    const solution = await Solution.findById(id);
    if (!solution) return res.status(404).json({ success: false, message: 'Solution not found' });

    // Remove existing votes
    solution.upvotes = solution.upvotes.filter(u => u.toString() !== req.userId);
    solution.downvotes = solution.downvotes.filter(d => d.toString() !== req.userId);

    if (type === 'up') solution.upvotes.push(req.userId);
    else if (type === 'down') solution.downvotes.push(req.userId);

    await solution.save();
    
    // Reward/Penalty for author
    const reward = type === 'up' ? 2 : -1;
    await User.findByIdAndUpdate(solution.userId, { $inc: { karmaPoints: reward } });

    res.json({ success: true, voteCount: solution.voteCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/community/reviews
 * @desc    Submit a peer review
 */
router.post('/reviews', authMiddleware, [
  body('submissionId').notEmpty().withMessage('Submission ID is required'),
  body('rating').isNumeric().withMessage('Rating is required'),
  body('overallFeedback').notEmpty().withMessage('Feedback is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { submissionId, comments, overallFeedback, rating, isExpertReview } = req.body;

    const review = new Review({
      reviewerId: req.userId,
      submissionId,
      comments,
      overallFeedback,
      rating,
      isExpertReview
    });

    await review.save();

    // Reward reviewer
    const reward = isExpertReview ? 50 : 20;
    await User.findByIdAndUpdate(req.userId, { 
      $inc: { karmaPoints: reward, 'stats.totalReviews': 1 } 
    });

    res.json({ success: true, review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/community/my
 * @desc    Get current user's shared solutions
 */
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const solutions = await Solution.find({ userId: req.userId })
      .sort({ createdAt: -1 });
    res.json({ success: true, solutions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/community/all
 * @desc    Get all shared solutions with pagination
 */
router.get('/all', authMiddleware, async (req, res) => {
  try {
    const solutions = await Solution.find({})
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, solutions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
