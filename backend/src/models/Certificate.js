const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const certificateSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    certificateId: { type: String, required: true, unique: true },
    recipientName: { type: String, required: true },
    courseName: { type: String, required: true },
    quizName: { type: String, default: '' },
    courseOrQuiz: { type: String, enum: ['course', 'quiz'], required: true },
    issueDate: { type: Date, default: Date.now },
    expiryDate: { type: Date },
    status: { type: String, enum: ['active', 'revoked', 'expired'], default: 'active' },
    revocationReason: { type: String, default: '' },
    score: { type: Number, default: 0 },
    grade: { type: String, default: '' },
    verificationUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

certificateSchema.index({ userId: 1 });
certificateSchema.index({ certificateId: 1 });
certificateSchema.index({ status: 1 });
certificateSchema.index({ createdAt: -1 });

certificateSchema.pre('save', function (next) {
  if (!this.certificateId) {
    this.certificateId = `GJV-CERT-${uuidv4().slice(0, 8).toUpperCase()}`;
  }
  if (!this.verificationUrl) {
    this.verificationUrl = `/verify/${this.certificateId}`;
  }
  next();
});

module.exports = mongoose.model('Certificate', certificateSchema);
