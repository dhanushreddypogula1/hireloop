const asyncHandler = require('express-async-handler');
const Application = require('../models/Application.model');
const Job = require('../models/Job.model');
const Notification = require('../models/Notification.model');

// ─── @route  POST /api/applications ──────────────────────────────────────────
// ─── @desc   Apply to a job ───────────────────────────────────────────────────
const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, coverLetter, answers } = req.body;

  const job = await Job.findById(jobId).populate('employer');
  if (!job) { res.status(404); throw new Error('Job not found'); }
  if (job.status !== 'active') { res.status(400); throw new Error('This job is no longer accepting applications'); }

  // Check duplicate
  const existing = await Application.findOne({ job: jobId, applicant: req.user._id });
  if (existing) { res.status(400); throw new Error('You have already applied to this job'); }

  // Use saved resume or uploaded
  const resume = req.user.resume || {};

  const application = await Application.create({
    job:      jobId,
    applicant:req.user._id,
    employer: job.employer._id,
    coverLetter,
    resume,
    answers:  answers || [],
    statusHistory: [{ status: 'Applied', note: 'Application submitted' }],
  });

  // Increment applicant count
  await Job.findByIdAndUpdate(jobId, { $inc: { applicantsCount: 1 } });

  // Notify employer
  await Notification.create({
    recipient: job.employer._id,
    type:      'application_received',
    title:     'New Application Received',
    message:   `${req.user.name} applied for "${job.title}"`,
    link:      `/employer/applications/${application._id}`,
    data:      { applicationId: application._id, jobId },
  });

  res.status(201).json({ success: true, message: 'Application submitted successfully', application });
});

// ─── @route  GET /api/applications/my ────────────────────────────────────────
// ─── @desc   Get my applications (jobseeker) ─────────────────────────────────
const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .populate('job', 'title company companyLogo location jobType salaryMin salaryMax')
    .sort('-createdAt')
    .lean();
  res.json({ success: true, applications });
});

// ─── @route  GET /api/applications/employer ──────────────────────────────────
// ─── @desc   Get all applications for employer's jobs ────────────────────────
const getEmployerApplications = asyncHandler(async (req, res) => {
  const { jobId, status, page = 1, limit = 20 } = req.query;
  const query = { employer: req.user._id };
  if (jobId)  query.job    = jobId;
  if (status) query.status = status;

  const skip = (page - 1) * limit;
  const total = await Application.countDocuments(query);

  const applications = await Application.find(query)
    .populate('applicant', 'name email avatar headline skills location resume phone')
    .populate('job', 'title')
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit));

  res.json({ success: true, total, applications });
});

// ─── @route  GET /api/applications/:id ───────────────────────────────────────
const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate('applicant', '-password')
    .populate('job');

  if (!application) { res.status(404); throw new Error('Application not found'); }

  // Mark as seen
  if (!application.seen && application.employer.toString() === req.user._id.toString()) {
    application.seen = true;
    await application.save();
  }

  res.json({ success: true, application });
});

// ─── @route  PUT /api/applications/:id/status ────────────────────────────────
// ─── @desc   Update application status (employer) ────────────────────────────
const updateStatus = asyncHandler(async (req, res) => {
  const { status, note, interview } = req.body;
  const application = await Application.findById(req.params.id);

  if (!application) { res.status(404); throw new Error('Application not found'); }
  if (application.employer.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }

  application.status = status;
  application.statusHistory.push({ status, note: note || '', changedAt: new Date() });

  if (status === 'Shortlisted') application.shortlisted = true;
  if (interview) application.interview = interview;

  await application.save();

  // Notify applicant
  const messages = {
    'Under Review':        'Your application is being reviewed',
    'Shortlisted':         '🎉 You have been shortlisted!',
    'Interview Scheduled': `📅 Interview scheduled: ${interview?.type || ''}`,
    'Offered':             '🎊 Congratulations! You received a job offer!',
    'Rejected':            'Your application status has been updated',
  };

  await Notification.create({
    recipient: application.applicant,
    type:      'status_changed',
    title:     `Application Update`,
    message:   messages[status] || `Status updated to ${status}`,
    link:      `/applications/${application._id}`,
    data:      { applicationId: application._id, status },
  });

  res.json({ success: true, message: 'Status updated', application });
});

// ─── @route  PUT /api/applications/:id/withdraw ──────────────────────────────
const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) { res.status(404); throw new Error('Not found'); }
  if (application.applicant.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }
  application.status = 'Withdrawn';
  application.statusHistory.push({ status: 'Withdrawn', note: 'Withdrawn by applicant' });
  await application.save();
  res.json({ success: true, message: 'Application withdrawn' });
});

// ─── @route  PUT /api/applications/:id/notes ─────────────────────────────────
const addEmployerNote = asyncHandler(async (req, res) => {
  const { note, rating } = req.body;
  const application = await Application.findById(req.params.id);
  if (!application) { res.status(404); throw new Error('Not found'); }
  if (application.employer.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }
  if (note !== undefined)   application.employerNotes = note;
  if (rating !== undefined) application.rating        = rating;
  await application.save();
  res.json({ success: true, message: 'Notes saved' });
});

module.exports = {
  applyToJob, getMyApplications, getEmployerApplications,
  getApplication, updateStatus, withdrawApplication, addEmployerNote,
};
