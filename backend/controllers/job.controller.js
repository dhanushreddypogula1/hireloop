const asyncHandler = require('express-async-handler');
const Job = require('../models/Job.model');
const Notification = require('../models/Notification.model');

// ─── @route  GET /api/jobs ────────────────────────────────────────────────────
// ─── @desc   Search & filter jobs ────────────────────────────────────────────
const getJobs = asyncHandler(async (req, res) => {
  const {
    q, location, jobType, experience, industry,
    salaryMin, salaryMax, remote,
    page = 1, limit = 12, sort = '-createdAt',
  } = req.query;

  const query = { status: 'active', approved: true };

  // Full-text search
  if (q) query.$text = { $search: q };

  // Filters
  if (location && location !== 'All') query.location = new RegExp(location, 'i');
  if (jobType   && jobType   !== 'All') query.jobType   = jobType;
  if (experience && experience !== 'All') query.experience = experience;
  if (industry  && industry  !== 'All') query.industry  = new RegExp(industry, 'i');
  if (remote === 'true') query.isRemote = true;
  if (salaryMin) query.salaryMin = { $gte: Number(salaryMin) };
  if (salaryMax) query.salaryMax = { $lte: Number(salaryMax) };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Job.countDocuments(query);

  const jobs = await Job.find(query)
    .populate('employer', 'name companyName companyLogo avatar')
    .sort(sort)
    .skip(skip)
    .limit(Number(limit))
    .lean();

  res.json({
    success: true,
    total,
    pages: Math.ceil(total / limit),
    page: Number(page),
    jobs,
  });
});

// ─── @route  GET /api/jobs/:id ────────────────────────────────────────────────
const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('employer', 'name companyName companyLogo companyWebsite companyDesc industry companySize');

  if (!job) { res.status(404); throw new Error('Job not found'); }

  // Increment views
  await Job.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

  res.json({ success: true, job });
});

// ─── @route  POST /api/jobs ───────────────────────────────────────────────────
// ─── @access Employer ─────────────────────────────────────────────────────────
const createJob = asyncHandler(async (req, res) => {
  const jobData = {
    ...req.body,
    employer: req.user._id,
    company:  req.user.companyName || req.body.company,
    companyLogo: req.user.companyLogo || '',
  };

  // Parse skills if sent as string
  if (typeof jobData.skills === 'string') {
    jobData.skills = jobData.skills.split(',').map(s => s.trim());
  }

  const job = await Job.create(jobData);

  res.status(201).json({ success: true, message: 'Job posted successfully', job });
});

// ─── @route  PUT /api/jobs/:id ────────────────────────────────────────────────
const updateJob = asyncHandler(async (req, res) => {
  let job = await Job.findById(req.params.id);
  if (!job) { res.status(404); throw new Error('Job not found'); }

  if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorized to update this job');
  }

  job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json({ success: true, message: 'Job updated', job });
});

// ─── @route  DELETE /api/jobs/:id ────────────────────────────────────────────
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) { res.status(404); throw new Error('Job not found'); }

  if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorized to delete this job');
  }

  await job.deleteOne();
  res.json({ success: true, message: 'Job deleted' });
});

// ─── @route  GET /api/jobs/employer/my-jobs ──────────────────────────────────
const getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ employer: req.user._id })
    .sort('-createdAt')
    .lean();
  res.json({ success: true, jobs });
});

// ─── @route  GET /api/jobs/featured ──────────────────────────────────────────
const getFeaturedJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ status: 'active', featured: true })
    .populate('employer', 'companyName companyLogo')
    .limit(6)
    .lean();
  res.json({ success: true, jobs });
});

module.exports = { getJobs, getJob, createJob, updateJob, deleteJob, getMyJobs, getFeaturedJobs };
