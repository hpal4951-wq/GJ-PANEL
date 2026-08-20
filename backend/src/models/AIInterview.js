const mongoose = require('mongoose');

const aiInterviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    role: { type: String, default: '' },
    questions: [{
      question: String,
      answer: String,
      score: Number,
      feedback: String,
      duration: Number,
    }],
    overallScore: { type: Number, default: 0 },
    maxScore: { type: Number, default: 100 },
    status: { type: String, enum: ['scheduled', 'in-progress', 'completed', 'cancelled'], default: 'scheduled' },
    feedback: { type: String, default: '' },
    recommendation: { type: String, default: '' },
    startTime: { type: Date },
    endTime: { type: Date },
    duration: { type: Number, default: 0 }, // in seconds
    technicalScore: { type: Number, default: 0 },
    communicationScore: { type: Number, default: 0 },
    problemSolvingScore: { type: Number, default: 0 },
    isReviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

aiInterviewSchema.index({ userId: 1 });
aiInterviewSchema.index({ status: 1 });
aiInterviewSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AIInterview', aiInterviewSchema);
