import express from 'express';
import { body, validationResult } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
import Group from '../models/Group.js';
import Challenge from '../models/Challenge.js';

const router = express.Router();

/**
 * @route   POST /api/groups
 * @desc    Create a new study group
 */
router.post('/', authMiddleware, [
  body('name').notEmpty().withMessage('Group name is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { name, description, isPrivate, membersLimit = 10 } = req.body;

    const group = new Group({
      name,
      description,
      creatorId: req.userId,
      isPrivate,
      membersLimit,
      members: [{ userId: req.userId, role: 'admin' }]
    });

    if (isPrivate) {
      group.invitationCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    await group.save();
    res.json({ success: true, group });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/groups
 * @desc    Get all public groups or user's groups
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { mine } = req.query;
    let query = { isPrivate: false };
    
    if (mine === 'true') {
      query = { 'members.userId': req.userId };
    }

    const groups = await Group.find(query)
      .populate('members.userId', 'name profilePicture')
      .limit(20);

    res.json({ success: true, groups });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/groups/:id/join
 * @desc    Join a group
 */
router.post('/:id/join', authMiddleware, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ success: false, message: 'Group not found' });

    if (group.members.length >= group.memberLimit) {
      return res.status(400).json({ success: false, message: 'Group is full' });
    }

    if (group.isPrivate && req.body.invitationCode !== group.invitationCode) {
      return res.status(403).json({ success: false, message: 'Invalid invitation code' });
    }

    const isMember = group.members.some(m => m.userId.toString() === req.userId);
    if (isMember) return res.status(400).json({ success: false, message: 'Already a member' });

    group.members.push({ userId: req.userId, role: 'member' });
    await group.save();

    res.json({ success: true, group });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
