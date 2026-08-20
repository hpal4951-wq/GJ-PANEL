const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
    questions: [{
      questionText: { type: String, required: true },
      options: [{ type: String, required: true }],
      correctAnswer: { type: Number, required: true },
      marks: { type: Number, default: 1 },
    }],
    totalMarks: { type: Number, default: 0 },
    timeLimit: { type: Number, required: true }, // in minutes
    passingScore: { type: Number, required: true }, // percentage
    isActive: { type: Boolean, default: true },
    attemptsCount: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

quizSchema.index({ title: 'text' });
quizSchema.index({ category: 1 });
quizSchema.index({ isActive: 1 });
quizSchema.index({ createdAt: -1 });

quizSchema.pre('save', function (next) {
  if (this.questions && this.questions.length > 0) {
    this.totalMarks = this.questions.reduce((sum, q) => sum + (q.marks || 1), 0);
  }
  next();
});

module.exports = mongoose.model('Quiz', quizSchema);
