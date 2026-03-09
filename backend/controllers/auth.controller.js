const asyncHandler = require('express-async-handler');
const User = require('../models/User.model');
const { sendTokenResponse } = require('../utils/generateToken');

// ─── @route  POST /api/auth/register ─────────────────────────────────────────
// ─── @access Public ──────────────────────────────────────────────────────────
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, companyName } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('Email already registered');
  }

  const userData = { name, email, password, role: role || 'jobseeker' };
  if (role === 'employer' && companyName) userData.companyName = companyName;

  const user = await User.create(userData);
  sendTokenResponse(user, 201, res, 'Account created successfully');
});

// ─── @route  POST /api/auth/login ────────────────────────────────────────────
// ─── @access Public ──────────────────────────────────────────────────────────
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Your account has been deactivated');
  }

  sendTokenResponse(user, 200, res, 'Login successful');
});

// ─── @route  GET /api/auth/me ─────────────────────────────────────────────────
// ─── @access Private ─────────────────────────────────────────────────────────
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user });
});

// ─── @route  PUT /api/auth/change-password ───────────────────────────────────
// ─── @access Private ─────────────────────────────────────────────────────────
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    res.status(400);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
  sendTokenResponse(user, 200, res, 'Password changed successfully');
});

module.exports = { register, login, getMe, changePassword };
