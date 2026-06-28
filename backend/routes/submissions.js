import express from 'express';
import { body, validationResult } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
import Submission from '../models/Submission.js';
import staticAnalyzer from '../services/staticAnalyzer.js';
import aiEvaluator from '../services/aiEvaluator.js';
import crypto from 'crypto';
import Solution from '../models/Solution.js';

const router = express.Router();

/**
 * @route   POST /api/submissions/evaluate
 * @desc    Submit code for evaluation
 * @access  Private
 */
router.post('/evaluate', authMiddleware, [
  body('code').notEmpty().withMessage('Code is required'),
  body('language').isIn([
    'javascript', 'typescript', 'python', 'java', 'cpp', 'csharp', 
    'go', 'rust', 'php', 'ruby', 'swift', 'kotlin', 'sql', 'r', 
    'perl', 'haskell', 'scala', 'lua'
  ]).withMessage('Invalid language'),
  body('interviewMode').optional().isBoolean()
], async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { code, language, interviewMode = false } = req.body;
    const startTime = Date.now();

    // Step 1: Run static analysis
    console.log('Running static analysis...');
    const staticAnalysis = staticAnalyzer.analyze(code, language);

    // Step 2: Run AI evaluation
    console.log('Running AI evaluation...');
    const aiEvaluation = await aiEvaluator.evaluateCode(code, language, interviewMode);

    // Step 3: Calculate DevScore
    const devScore = aiEvaluator.calculateDevScore(aiEvaluation, staticAnalysis);

    const evaluationTime = Date.now() - startTime;

    // Step 4: Save submission
    const submission = new Submission({
      userId: req.userId,
      code,
      language,
      interviewMode,
      staticAnalysis,
      aiEvaluation,
      devScore,
      evaluationTime
    });

    await submission.save();

    // Step 5: Return results
    res.json({
      success: true,
      message: 'Code evaluated successfully',
      data: {
        submissionId: submission._id,
        devScore: submission.devScore,
        staticAnalysis: submission.staticAnalysis,
        aiEvaluation: submission.aiEvaluation,
        skillBreakdown: submission.skillBreakdown,
        evaluationTime
      }
    });

  } catch (error) {
    console.error('Evaluation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to evaluate code',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/submissions/rewrite
 * @desc    Get AI-rewritten/improved version of submitted code
 * @access  Private
 */
router.post('/rewrite', authMiddleware, [
  body('code').notEmpty().withMessage('Code is required'),
  body('language').isIn([
    'javascript', 'typescript', 'python', 'java', 'cpp', 'csharp', 
    'go', 'rust', 'php', 'ruby', 'swift', 'kotlin', 'sql', 'r', 
    'perl', 'haskell', 'scala', 'lua'
  ]).withMessage('Invalid language')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { code, language } = req.body;

    // Use the existing aiEvaluator singleton (already has the Gemini client)
    const rewrittenCode = await aiEvaluator.rewriteCode(code, language);

    res.json({ success: true, rewrittenCode });

  } catch (error) {
    console.error('Rewrite route error:', error);
    res.status(500).json({ success: false, message: 'Failed to rewrite code: ' + (error.message || 'API Error') });
  }
});

/**
 * @route   POST /api/submissions/explain
 * @desc    Explain a specific code concept dynamically
 * @access  Private
 */
router.post('/explain', authMiddleware, [
  body('concept').notEmpty().withMessage('Concept is required'),
  body('mode').isIn(['beginner', 'advanced']).withMessage('Invalid mode')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { concept, mode } = req.body;

    // We import GoogleGenAI directly here or use aiEvaluator
    const { GoogleGenAI } = await import('@google/genai');
    const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    let prompt = `You are a helpful programming tutor. Explain the concept "${concept}". `;
    if (mode === 'beginner') {
      prompt += "Explain it like I am 5 years old. Use simple analogies, avoid heavy jargon.";
    } else {
      prompt += "Explain it like I am interviewing for a Senior engineering role at Google. Be highly technically accurate and refer to memory/CPU implications.";
    }

    const response = await client.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });

    res.json({
      success: true,
      explanation: response.text
    });

  } catch (error) {
    console.error('Explain error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate explanation' });
  }
});

/**
 * @route   GET /api/submissions/history
 * @desc    Get user's submission history
 * @access  Private
 */
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { limit = 10, skip = 0 } = req.query;

    const submissions = await Submission.find({ userId: req.userId })
      .sort({ submittedAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('language interviewMode devScore aiEvaluation submittedAt evaluationTime');

    const total = await Submission.countDocuments({ userId: req.userId });

    res.json({
      success: true,
      data: {
        submissions,
        pagination: {
          total,
          limit: parseInt(limit),
          skip: parseInt(skip),
          hasMore: total > parseInt(skip) + submissions.length
        }
      }
    });

  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve submission history'
    });
  }
});

/**
 * @route   GET /api/submissions/:id
 * @desc    Get specific submission details
 * @access  Private
 */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const submission = await Submission.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    res.json({
      success: true,
      data: { submission }
    });

  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve submission'
    });
  }
});

/**
 * @route   GET /api/submissions/stats/dashboard
 * @desc    Get dashboard statistics
 * @access  Private
 */
router.get('/stats/dashboard', authMiddleware, async (req, res) => {
  try {
    // Get all user submissions
    const submissions = await Submission.find({ userId: req.userId }).sort({ submittedAt: -1 });
    const totalSolutions = await Solution.countDocuments({ userId: req.userId });
    const totalPublicLinks = await Submission.countDocuments({ userId: req.userId, shareHash: { $exists: true } });

    if (submissions.length === 0) {
      return res.json({
        success: true,
        data: {
          overallStats: null,
          recentSubmissions: [],
          skillTrends: null,
          weakestSkill: null
        }
      });
    }

    // Calculate statistics
    const latestScore = submissions[0].devScore.overall;
    const averageScore = Math.round(
      submissions.reduce((sum, s) => sum + s.devScore.overall, 0) / submissions.length
    );

    // Skill averages
    const skillAverages = {
      codeQuality: 0,
      security: 0,
      performance: 0,
      readability: 0
    };

    submissions.forEach(s => {
      skillAverages.codeQuality += s.aiEvaluation.codeQuality.score;
      skillAverages.security += s.aiEvaluation.security.score;
      skillAverages.performance += (s.aiEvaluation.timeComplexity.score + s.aiEvaluation.spaceComplexity.score) / 2;
      skillAverages.readability += s.aiEvaluation.readability.score;
    });

    Object.keys(skillAverages).forEach(key => {
      skillAverages[key] = Math.round(skillAverages[key] / submissions.length);
    });

    // Find weakest skill
    const weakestSkill = Object.entries(skillAverages)
      .sort(([, a], [, b]) => a - b)[0];

    // Recent 5 submissions for chart
    const recentSubmissions = submissions.slice(0, 5).reverse().map(s => ({
      id: s._id,
      score: s.devScore.overall,
      date: s.submittedAt,
      language: s.language
    }));

    // Skill trends (last 10 submissions)
    const skillTrends = submissions.slice(0, 10).reverse().map(s => ({
      date: s.submittedAt,
      score: s.devScore.overall,
      language: s.language,
      codeQuality: s.aiEvaluation.codeQuality.score,
      security: s.aiEvaluation.security.score,
      performance: Math.round((s.aiEvaluation.timeComplexity.score + s.aiEvaluation.spaceComplexity.score) / 2),
      readability: s.aiEvaluation.readability.score
    }));

    res.json({
      success: true,
      data: {
        overallStats: {
          latestScore,
          averageScore,
          totalSubmissions: submissions.length,
          totalPosts: totalSolutions,
          totalPublicLinks: totalPublicLinks,
          improvementTrend: submissions.length > 1 ? latestScore - submissions[1].devScore.overall : 0
        },
        skillAverages,
        weakestSkill: {
          name: weakestSkill[0],
          score: weakestSkill[1]
        },
        recentSubmissions,
        skillTrends
      }
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard statistics'
    });
  }
});

/**
 * @route   POST /api/submissions/share/:id
 * @desc    Generate a shareable link for a submission
 */
router.post('/share/:id', authMiddleware, async (req, res) => {
  try {
    const submission = await Submission.findOne({ _id: req.params.id, userId: req.userId });
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });

    if (!submission.shareHash) {
      submission.shareHash = crypto.randomBytes(16).toString('hex');
      submission.isPublic = true;
      await submission.save();
    }

    res.json({ success: true, shareHash: submission.shareHash });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/submissions/public/:hash
 * @desc    Get public evaluation details by hash
 */
router.get('/public/:hash', async (req, res) => {
  try {
    const submission = await Submission.findOne({ shareHash: req.params.hash, isPublic: true })
      .select('code language devScore aiEvaluation submittedAt -_id')
      .populate('userId', 'name profilePicture');

    if (!submission) return res.status(404).json({ success: false, message: 'Public evaluation not found' });

    res.json({ success: true, data: { submission } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/submissions/interview-chat
 * @desc    Real-time AI mock interviewer response
 * @access  Private
 */
router.post('/interview-chat', authMiddleware, async (req, res) => {
  try {
    const { problem, difficulty, userCode, conversation, userMessage, hintsUsed, language } = req.body;
    const { GoogleGenAI } = await import('@google/genai');
    const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `You are an expert technical interviewer at a top tech company (like Google or Meta). You are conducting a ${difficulty} difficulty coding interview.

Problem: "${problem}"
Programming Language: ${language}

Conversation so far:
${conversation || 'Interview just started.'}

Candidate's current code:
\`\`\`${language}
${userCode || '(No code written yet)'}
\`\`\`

Hints already given: ${hintsUsed || 0}
Candidate's latest message: "${userMessage}"

INSTRUCTIONS:
- Respond as a professional but supportive technical interviewer
- Keep responses concise (2-4 sentences max)
- Ask follow-up questions to probe deeper understanding
- If code looks correct, ask about time/space complexity and edge cases
- If code is incomplete, give subtle non-spoiling nudges
- Celebrate small wins to keep the candidate motivated
- Do NOT give away the solution directly
- Respond ONLY with the interviewer's reply, no meta-commentary`;

    const response = await client.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt
    });

    res.json({ success: true, reply: response.text });
  } catch (error) {
    console.error('Interview chat error:', error);
    res.status(500).json({ success: false, message: 'AI interviewer unavailable' });
  }
});

/**
 * @route   POST /api/submissions/interview-report
 * @desc    Generate a detailed mock interview performance report
 * @access  Private
 */
router.post('/interview-report', authMiddleware, async (req, res) => {
  try {
    const { problem, code, language, difficulty, messages, hintsUsed, timeTaken } = req.body;
    const { GoogleGenAI } = await import('@google/genai');
    const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const conversationText = (messages || [])
      .map(m => `${m.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
      .join('\n');

    const prompt = `You are an expert technical interviewer. Evaluate this mock interview performance and output ONLY valid JSON.

Problem: "${problem}"
Difficulty: ${difficulty}
Language: ${language}
Time Taken: ${Math.floor((timeTaken || 0) / 60)} minutes
Hints Used: ${hintsUsed || 0}

Final Code:
\`\`\`${language}
${code || '(no code submitted)'}
\`\`\`

Full Conversation:
${conversationText || '(no conversation)'}

Produce a JSON object with EXACTLY these fields:
{
  "overall": <number 0-100>,
  "problemSolving": <number 0-100>,
  "codeQuality": <number 0-100>,
  "communication": <number 0-100>,
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
  "verdict": "<2-3 sentence overall verdict about the candidate's performance and interview readiness>"
}

Scoring guide:
- Deduct 5-8 points per hint used from overall
- Reward clear communication and asking clarifying questions
- Evaluate correctness, edge case handling, and complexity awareness
- Be honest but fair and encouraging`;

    const response = await client.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    let report;
    try {
      report = JSON.parse(response.text);
    } catch {
      const match = response.text.match(/\{[\s\S]*\}/);
      report = match ? JSON.parse(match[0]) : null;
    }

    if (!report) throw new Error('Failed to parse AI report');

    res.json({ success: true, report });
  } catch (error) {
    console.error('Interview report error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate report' });
  }
});

export default router;

