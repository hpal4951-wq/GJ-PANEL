const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    action: { type: String, required: true },
    category: {
      type: String,
      enum: ['auth', 'user', 'job', 'internship', 'application', 'course', 'quiz', 'certificate', 'payment', 'service', 'system'],
      required: true,
    },
    details: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ipAddress: { type: String, default: '' },
  },
  { timestamps: true }
);

activitySchema.index({ userId: 1 });
activitySchema.index({ category: 1 });
activitySchema.index({ createdAt: -1 });
activitySchema.index({ action: 'text' });

module.exports = mongoose.model('Activity', activitySchema);
