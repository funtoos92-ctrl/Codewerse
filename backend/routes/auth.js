import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { generateToken, authMiddleware } from '../middleware/auth.js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { sendEmail } from '../services/notificationService.js';

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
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

    const { email, password, name } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'User with this email already exists' 
      });
    }

    // Create new user
    const user = new User({
      email,
      password,
      name
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: user.toJSON(),
        token
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error during registration' 
    });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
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

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // === 2FA Handling ===
    if (user.twoFactorEnabled) {
       // Generate 6 digit OTP for 2FA login
       const otp = Math.floor(100000 + Math.random() * 900000).toString();
       const salt = await bcrypt.genSalt(10);
       const hashedOtp = await bcrypt.hash(otp, salt);
       
       user.otp = {
          code: hashedOtp,
          expiresAt: Date.now() + 10 * 60 * 1000,
          attempts: 0
       };
       await user.save();

       const html = `<h2>Welcome Back!</h2><p>Your two-factor authentication (2FA) login code is: <strong>${otp}</strong></p><p>Expires in 10 minutes.</p>`;
       await sendEmail(user.email, 'Your 2FA Login Code', html);

       return res.json({
         success: true,
         require2FA: true,
         userId: user._id,
         message: '2FA required. OTP sent to your email.'
       });
    }

    // Generate token if NO 2FA
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error during login' 
    });
  }
});

/**
 * @route   POST /api/auth/login/verify-2fa
 * @desc    Verify 2FA OTP for login
 * @access  Public
 */
router.post('/login/verify-2fa', [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('Valid OTP is required')
], async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findById(userId);

    if (!user || !user.otp || !user.otp.code) {
       return res.status(400).json({ success: false, message: 'Invalid session or expired OTP.' });
    }

    if (Date.now() > user.otp.expiresAt) {
       user.otp = undefined; await user.save();
       return res.status(400).json({ success: false, message: 'OTP has expired' });
    }

    if (user.otp.attempts >= 3) {
       user.otp = undefined; await user.save();
       return res.status(400).json({ success: false, message: 'Too many attempts. Login again.' });
    }

    const isMatch = await bcrypt.compare(otp.toString(), user.otp.code);
    if (!isMatch) {
       user.otp.attempts += 1;
       await user.save();
       return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    // Success
    user.otp = undefined;
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error('2FA Verify error:', error);
    res.status(500).json({ success: false, message: 'Server error during 2FA verification' });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', authMiddleware, async (req, res) => {
   try {
      res.json({
         success: true,
         data: { user: req.user.toJSON() }
      });
   } catch(error) {
      console.error('Get user error:', error);
      res.status(500).json({ success: false, message: 'Server error' });
   }
});

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile & preferences
 * @access  Private
 */
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const { name, email, bio, location, profilePicture, preferences, notificationPreferences, twoFactorEnabled } = req.body;

    if (name !== undefined) user.name = name;
    if (email !== undefined) {
      // check if email taken by someone else
      if (email !== user.email) {
         const existing = await User.findOne({ email });
         if (existing) return res.status(400).json({ success: false, message: 'Email already in use' });
         user.email = email;
      }
    }
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;
    if (preferences !== undefined) user.preferences = { ...user.preferences, ...preferences };
    if (notificationPreferences !== undefined) user.notificationPreferences = { ...user.notificationPreferences, ...notificationPreferences };
    if (twoFactorEnabled !== undefined) {
      // Allow modifying 2FA enabled status securely
      user.twoFactorEnabled = twoFactorEnabled;
    }

    await user.save();

    res.json({ success: true, message: 'Profile updated successfully', data: { user: user.toJSON() } });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
});

/**
 * @route   POST /api/auth/otp/send
 * @desc    Send a 6-digit OTP to user's email for sensitive actions
 * @access  Private
 */
router.post('/otp/send', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Generate 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Hash the OTP
    const salt = await bcrypt.genSalt(10);
    const hashedOtp = await bcrypt.hash(otp, salt);

    user.otp = {
       code: hashedOtp,
       expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
       attempts: 0
    };
    await user.save();

    const html = `
      <h2>Security Verification</h2>
      <p>Your verification code is: <strong>${otp}</strong></p>
      <p>This code expires in 10 minutes. Do not share this code with anyone.</p>
    `;

    await sendEmail(user.email, 'Your Verification Code', html);

    res.json({ success: true, message: 'OTP sent to your email' });
  } catch (error) {
    console.error('OTP Send error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
});

/**
 * @route   POST /api/auth/otp/verify
 * @desc    Verify OTP
 * @access  Private
 */
router.post('/otp/verify', authMiddleware, async (req, res) => {
  try {
    const { otp } = req.body;
    if (!otp) return res.status(400).json({ success: false, message: 'OTP is required' });

    const user = await User.findById(req.userId);
    if (!user || !user.otp || !user.otp.code) {
       return res.status(400).json({ success: false, message: 'No OTP generated. Please request one.' });
    }

    if (Date.now() > user.otp.expiresAt) {
       user.otp = undefined;
       await user.save();
       return res.status(400).json({ success: false, message: 'OTP has expired' });
    }

    if (user.otp.attempts >= 3) {
       user.otp = undefined;
       await user.save();
       return res.status(400).json({ success: false, message: 'Too many failed attempts. Request a new OTP.' });
    }

    const isMatch = await bcrypt.compare(otp.toString(), user.otp.code);
    if (!isMatch) {
       user.otp.attempts += 1;
       await user.save();
       return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    // Success - clear OTP
    user.otp = undefined;
    await user.save();

    res.json({ success: true, message: 'OTP verified successfully' });
  } catch (error) {
    console.error('OTP Verify error:', error);
    res.status(500).json({ success: false, message: 'Failed to verify OTP' });
  }
});

/**
 * @route   POST /api/auth/password/change
 * @desc    Change Password securely from settings
 * @access  Private
 */
router.post('/password/change', authMiddleware, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.userId);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
       return res.status(400).json({ success: false, message: 'Incorrect current password' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Failed to change password' });
  }
});

/**
 * @route   POST /api/auth/password/forgot
 * @desc    Generate password reset token
 * @access  Public
 */
router.post('/password/forgot', [
  body('email').isEmail().withMessage('Valid email required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { email } = req.body;
    const user = await User.findOne({ email });
    
    // Always return success to prevent email enumeration attacks
    if (!user) {
       return res.json({ success: true, message: 'If that email exists, a reset link was sent.' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 mins
    await user.save();

    const clientUrl = process.env.CLIENT_URL ? process.env.CLIENT_URL.trim() : 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    const html = `
      <h2>Password Reset Request</h2>
      <p>Click the link below to reset your password. The link expires in 15 minutes.</p>
      <a href="${resetUrl}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 10px;">Reset Password</a>
      <p style="margin-top: 20px; font-size: 12px; color: #666;">If you did not request this, please ignore this email.</p>
    `;

    await sendEmail(user.email, 'Password Reset Link', html);

    res.json({ success: true, message: 'If that email exists, a reset link was sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ success: false, message: 'Failed to process request' });
  }
});

/**
 * @route   POST /api/auth/password/reset/:token
 * @desc    Reset forgotten password via token
 * @access  Public
 */
router.post('/password/reset', [
  body('token').notEmpty().withMessage('Token is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { token, newPassword } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
       resetPasswordToken: hashedToken,
       resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
       return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully. You can now login.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ success: false, message: 'Failed to reset password' });
  }
});

export default router;
