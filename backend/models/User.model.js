const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const educationSchema = new mongoose.Schema({
  degree:      { type: String, required: true },
  institution: { type: String, required: true },
  field:       { type: String },
  startYear:   { type: Number },
  endYear:     { type: Number },
  grade:       { type: String },
}, { _id: false });

const experienceSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  company:     { type: String, required: true },
  location:    { type: String },
  startDate:   { type: Date },
  endDate:     { type: Date },
  current:     { type: Boolean, default: false },
  description: { type: String },
}, { _id: false });

const userSchema = new mongoose.Schema({
  // ─── Common Fields ─────────────────────────────
  name:     { type: String, required: [true, 'Name is required'], trim: true },
  email:    { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  password: { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
  role:     { type: String, enum: ['jobseeker', 'employer', 'admin'], default: 'jobseeker' },
  avatar:   { type: String, default: '' },
  phone:    { type: String, default: '' },
  location: { type: String, default: '' },
  bio:      { type: String, default: '', maxlength: 500 },
  isActive: { type: Boolean, default: true },

  // ─── Job Seeker Fields ─────────────────────────
  headline:      { type: String, default: '' },        // "Full Stack Developer | 3 YOE"
  skills:        [{ type: String }],
  education:     [educationSchema],
  experience:    [experienceSchema],
  resume:        { url: String, publicId: String, uploadedAt: Date },
  portfolioUrl:  { type: String, default: '' },
  linkedinUrl:   { type: String, default: '' },
  githubUrl:     { type: String, default: '' },
  expectedSalary:{ type: String, default: '' },
  jobType:       { type: String, enum: ['Full-time', 'Part-time', 'Remote', 'Internship', 'Any'], default: 'Any' },
  openToWork:    { type: Boolean, default: true },

  // ─── Employer Fields ───────────────────────────
  companyName:    { type: String, default: '' },
  companyWebsite: { type: String, default: '' },
  companySize:    { type: String, enum: ['1-10', '11-50', '51-200', '201-500', '500+', ''], default: '' },
  industry:       { type: String, default: '' },
  companyLogo:    { type: String, default: '' },
  companyDesc:    { type: String, default: '' },

  // ─── Auth ──────────────────────────────────────
  resetPasswordToken:   String,
  resetPasswordExpire:  Date,
  emailVerified:        { type: Boolean, default: false },
  emailVerifyToken:     String,

  // ─── AI Parsed Resume Data ──────────────────────
  parsedResume: {
    skills:     [String],
    experience: [String],
    education:  [String],
    summary:    String,
    parsedAt:   Date,
  },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Virtual: full profile completion percentage
userSchema.virtual('profileCompletion').get(function () {
  if (this.role !== 'jobseeker') return 100;
  const fields = [this.name, this.email, this.avatar, this.headline,
    this.skills?.length, this.education?.length, this.experience?.length,
    this.resume?.url, this.phone, this.location];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
});

userSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('User', userSchema);
