const asyncHandler = require('express-async-handler');
const User = require('../models/User.model');
const { cloudinary } = require('../config/cloudinary');
const { parseResumeWithAI } = require('./ai.controller');

// ─── @route  PUT /api/users/profile ──────────────────────────────────────────
const updateProfile = asyncHandler(async (req, res) => {
  const {
    name, phone, location, bio, headline, skills, portfolioUrl,
    linkedinUrl, githubUrl, expectedSalary, jobType, openToWork,
    companyName, companyWebsite, companySize, industry, companyDesc,
  } = req.body;

  const user = await User.findById(req.user._id);

  // Common fields
  if (name)     user.name     = name;
  if (phone)    user.phone    = phone;
  if (location) user.location = location;
  if (bio !== undefined) user.bio = bio;

  // Jobseeker fields
  if (user.role === 'jobseeker') {
    if (headline)      user.headline      = headline;
    if (skills)        user.skills        = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim());
    if (portfolioUrl)  user.portfolioUrl  = portfolioUrl;
    if (linkedinUrl)   user.linkedinUrl   = linkedinUrl;
    if (githubUrl)     user.githubUrl     = githubUrl;
    if (expectedSalary)user.expectedSalary= expectedSalary;
    if (jobType)       user.jobType       = jobType;
    if (openToWork !== undefined) user.openToWork = openToWork;
  }

  // Employer fields
  if (user.role === 'employer') {
    if (companyName)    user.companyName    = companyName;
    if (companyWebsite) user.companyWebsite = companyWebsite;
    if (companySize)    user.companySize    = companySize;
    if (industry)       user.industry       = industry;
    if (companyDesc)    user.companyDesc    = companyDesc;
  }

  await user.save();
  res.json({ success: true, message: 'Profile updated', user });
});

// ─── @route  PUT /api/users/education ────────────────────────────────────────
const updateEducation = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.education = req.body.education;
  await user.save();
  res.json({ success: true, message: 'Education updated', education: user.education });
});

// ─── @route  PUT /api/users/experience ───────────────────────────────────────
const updateExperience = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.experience = req.body.experience;
  await user.save();
  res.json({ success: true, message: 'Experience updated', experience: user.experience });
});

// ─── @route  POST /api/users/resume ──────────────────────────────────────────
const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) { res.status(400); throw new Error('No file uploaded'); }

  const user = await User.findById(req.user._id);

  // Delete old resume from Cloudinary
  if (user.resume?.publicId) {
    await cloudinary.uploader.destroy(user.resume.publicId, { resource_type: 'raw' });
  }

  user.resume = {
    url:        req.file.path,
    publicId:   req.file.filename,
    uploadedAt: new Date(),
  };

  await user.save();

  // Trigger AI parsing in background
  parseResumeWithAI(user._id, req.file.path).catch(console.error);

  res.json({ success: true, message: 'Resume uploaded successfully', resume: user.resume });
});

// ─── @route  POST /api/users/avatar ──────────────────────────────────────────
const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) { res.status(400); throw new Error('No file uploaded'); }

  const user = await User.findById(req.user._id);
  user.avatar = req.file.path;
  await user.save();

  res.json({ success: true, message: 'Avatar updated', avatar: user.avatar });
});

// ─── @route  GET /api/users/:id ──────────────────────────────────────────────
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    '-password -resetPasswordToken -emailVerifyToken -parsedResume'
  );
  if (!user) { res.status(404); throw new Error('User not found'); }
  res.json({ success: true, user });
});

// ─── @route  GET /api/users/bookmarks ────────────────────────────────────────
const getSavedJobs = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('savedJobs');
  res.json({ success: true, savedJobs: user.savedJobs || [] });
});

module.exports = {
  updateProfile, updateEducation, updateExperience,
  uploadResume, uploadAvatar, getUserProfile, getSavedJobs,
};
