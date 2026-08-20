const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    shortDescription: { type: String, default: '' },
    category: { type: String, required: true },
    thumbnail: { type: String, default: '' },
    videos: [{
      title: String,
      url: String,
      duration: String,
      order: Number,
    }],
    resources: [{
      title: String,
      type: { type: String, enum: ['pdf', 'link', 'document'] },
      url: String,
    }],
    price: { type: Number, default: 0 },
    isFree: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: false },
    enrolledCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    instructor: { type: String, default: '' },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    tags: [String],
    totalLessons: { type: Number, default: 0 },
    totalDuration: { type: String, default: '0 hours' },
  },
  { timestamps: true }
);

courseSchema.index({ title: 'text', description: 'text' });
courseSchema.index({ category: 1 });
courseSchema.index({ isPublished: 1 });
courseSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Course', courseSchema);
