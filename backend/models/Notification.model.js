const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['application_received', 'status_changed', 'interview_scheduled',
           'job_match', 'message', 'job_approved', 'profile_view'],
    required: true,
  },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  link:    { type: String },               // frontend route to navigate to
  read:    { type: Boolean, default: false },
  data:    { type: mongoose.Schema.Types.Mixed }, // extra payload
}, { timestamps: true });

notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
