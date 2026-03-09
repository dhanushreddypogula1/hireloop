const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  // ─── Core ───────────────────────────────────────
  title:       { type: String, required: [true, 'Job title is required'], trim: true },
  description: { type: String, required: [true, 'Job description is required'] },
  employer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // ─── Details ────────────────────────────────────
  company:     { type: String, required: true },
  companyLogo: { type: String, default: '' },
  location:    { type: String, required: true },
  isRemote:    { type: Boolean, default: false },
  jobType:     { type: String, enum: ['Full-time', 'Part-time', 'Remote', 'Internship', 'Contract'], required: true },
  experience:  { type: String, enum: ['Entry Level', 'Mid Level', 'Senior', 'Lead', 'Manager', 'Any'], default: 'Any' },
  industry:    { type: String, default: '' },

  // ─── Compensation ───────────────────────────────
  salaryMin:     { type: Number },
  salaryMax:     { type: Number },
  salaryCurrency:{ type: String, default: 'USD' },
  salaryPeriod:  { type: String, enum: ['Hour', 'Month', 'Year'], default: 'Year' },
  showSalary:    { type: Boolean, default: true },

  // ─── Requirements ───────────────────────────────
  skills:         [{ type: String }],
  qualifications: [{ type: String }],
  responsibilities:[{ type: String }],
  niceToHave:     [{ type: String }],

  // ─── Application Settings ───────────────────────
  applicationDeadline: { type: Date },
  applicationEmail:    { type: String },
  externalLink:        { type: String },   // apply on company website
  questionnaire:       [{
    question: String,
    type: { type: String, enum: ['text', 'boolean', 'multiple'], default: 'text' },
    options: [String],
    required: Boolean,
  }],

  // ─── Status & Metrics ───────────────────────────
  status:           { type: String, enum: ['draft', 'active', 'closed', 'paused'], default: 'active' },
  applicantsCount:  { type: Number, default: 0 },
  views:            { type: Number, default: 0 },
  featured:         { type: Boolean, default: false },
  approved:         { type: Boolean, default: true },  // admin approval

  // ─── AI embedding for matching ──────────────────
  embedding:        [{ type: Number }],   // vector for similarity search
  aiScore:          { type: Number },     // quality score
}, { timestamps: true });

// Indexes for search
jobSchema.index({ title: 'text', description: 'text', company: 'text', skills: 'text' });
jobSchema.index({ location: 1, jobType: 1, experience: 1, status: 1 });
jobSchema.index({ employer: 1, status: 1 });
jobSchema.index({ salaryMin: 1, salaryMax: 1 });
jobSchema.index({ createdAt: -1 });

// Virtual: salary display string
jobSchema.virtual('salaryRange').get(function () {
  if (!this.showSalary || !this.salaryMin) return 'Not disclosed';
  const fmt = (n) => n >= 1000 ? `${(n/1000).toFixed(0)}k` : n;
  return `$${fmt(this.salaryMin)}–$${fmt(this.salaryMax)} / ${this.salaryPeriod}`;
});

jobSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Job', jobSchema);
