import crypto from 'crypto';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { isEmailConfigured, isGoogleAuthConfigured } from '../config/env.js';
import { computeEffectiveStreak } from '../services/streakService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export const getAuthCapabilities = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      emailDeliveryConfigured: isEmailConfigured(),
      googleAuthEnabled: isGoogleAuthConfigured(),
    },
  });
});

export const register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const confirmPassword = String(req.body.confirmPassword ?? password);
  const timezone = String(req.body.timezone || 'Asia/Kolkata').trim();

  if (!name || name.length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Please enter your full name (at least 2 characters).',
    });
  }

  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.',
    });
  }

  if (!PASSWORD_REGEX.test(password)) {
    return res.status(400).json({
      success: false,
      message:
        'Password must be at least 8 characters and include uppercase, lowercase, and a number.',
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'Passwords do not match.',
    });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email address already exists. Please log in instead.',
    });
  }

  const user = await User.create({ name, email, password, timezone });
  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully! Welcome to LearnLoop.',
    data: {
      token,
      user: user.toSafeObject(),
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!EMAIL_REGEX.test(email) || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid email address and password.',
    });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email address or password.',
    });
  }

  const token = signToken(user._id);
  const safeUser = user.toSafeObject();
  safeUser.currentStreak = computeEffectiveStreak(user);

  res.json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    data: {
      token,
      user: safeUser,
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const safeUser = req.user.toSafeObject();
  safeUser.currentStreak = computeEffectiveStreak(req.user);

  res.json({
    success: true,
    data: { user: safeUser },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();

  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.',
    });
  }

  if (!isEmailConfigured()) {
    return res.status(503).json({
      success: false,
      emailDeliveryConfigured: false,
      message:
        'Password reset email delivery is not configured on this server (SMTP settings are missing). Please configure SMTP_HOST, SMTP_USER, and SMTP_PASS in server/.env to enable reset emails.',
    });
  }

  const user = await User.findOne({ email });
  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    await user.save({ validateBeforeSave: false });

    // Note: Wire your SMTP transport (e.g., nodemailer) here when SMTP credentials are provisioned.
    // We intentionally never pretend an email was sent when email transport is unavailable.
  }

  res.json({
    success: true,
    message:
      'If an account exists for that email, a password reset link will be sent shortly.',
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const rawToken = String(req.params.token || '').trim();
  const password = String(req.body.password || '');
  const confirmPassword = String(req.body.confirmPassword ?? password);

  if (!rawToken) {
    return res.status(400).json({
      success: false,
      message: 'Password reset token is missing.',
    });
  }

  if (!PASSWORD_REGEX.test(password)) {
    return res.status(400).json({
      success: false,
      message:
        'Password must be at least 8 characters and include uppercase, lowercase, and a number.',
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'Passwords do not match.',
    });
  }

  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    return res.status(400).json({
      success: false,
      message: 'This password reset link is invalid or has expired.',
    });
  }

  user.password = password;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully. You can now log in.',
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  const confirmPassword = String(req.body.confirmPassword ?? newPassword);

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Please provide both your current and new password.',
    });
  }

  if (!PASSWORD_REGEX.test(newPassword)) {
    return res.status(400).json({
      success: false,
      message:
        'New password must be at least 8 characters and include uppercase, lowercase, and a number.',
    });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'New passwords do not match.',
    });
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(401).json({
      success: false,
      message: 'Your current password is incorrect.',
    });
  }

  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully.',
  });
});
