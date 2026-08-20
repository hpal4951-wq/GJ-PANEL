const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    answers: [{
      questionIndex: Number,
      selectedAnswer: Number,
      isCorrect: Boolean,
    }],
    score: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    passed: { type: Boolean, default: false },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    timeTaken: { type: Number, default: 0 }, // in seconds
    status: { type: String, enum: ['in-progress', 'completed', 'timed-out'], default: 'completed' },
    ipAddress: { type: String, default: '' },
    suspiciousActivity: { type: Boolean, default: false },
    monitoringNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

quizAttemptSchema.index({ userId: 1 });
quizAttemptSchema.index({ quizId: 1 });
quizAttemptSchema.index({ createdAt: -1 });
quizAttemptSchema.index({ passed: 1 });

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
