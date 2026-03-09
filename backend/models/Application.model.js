const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job:       { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  employer:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // ─── Application Data ───────────────────────────
  coverLetter:   { type: String, default: '' },
  resume:        { url: String, publicId: String },     // snapshot at time of apply
  answers:       [{ question: String, answer: String }],// questionnaire answers

  // ─── Status Lifecycle ───────────────────────────
  status: {
    type: String,
    enum: ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Offered', 'Rejected', 'Withdrawn'],
    default: 'Applied',
  },
  statusHistory: [{
    status:    String,
    changedAt: { type: Date, default: Date.now },
    note:      String,
  }],

  // ─── Interview ──────────────────────────────────
  interview: {
    scheduledAt: Date,
    type:        { type: String, enum: ['Phone', 'Video', 'On-site', 'Technical'] },
    link:        String,      // Google Meet / Zoom
    notes:       String,
  },

  // ─── Employer Notes ─────────────────────────────
  employerNotes:  { type: String, default: '' },
  rating:         { type: Number, min: 1, max: 5 },

  // ─── AI Matching Score ──────────────────────────
  matchScore:     { type: Number },   // 0–100, computed by AI
  matchInsights:  { type: String },   // AI explanation

  // ─── Flags ──────────────────────────────────────
  seen:           { type: Boolean, default: false },
  shortlisted:    { type: Boolean, default: false },
}, { timestamps: true });

applicationSchema.index({ job: 1, applicant: 1 }, { unique: true }); // no duplicate applications
applicationSchema.index({ employer: 1, status: 1 });
applicationSchema.index({ applicant: 1, createdAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);
