import mongoose from 'mongoose';

// Define the Resource schema
const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    required: [true, 'Title is required'],
    minlength: [1, 'Title cannot be empty'],
  },
  content: {
    type: String,
    trim: true,
    required: [true, 'Content is required'],
    minlength: [1, 'Content cannot be empty'],
  },
  category: {
    type: String,
    enum: ['resume-tips', 'interview-preparation', 'career-growth', 'training', 'internship'],
    required: [true, 'Category is required'],
  },
  type: {
    type: String,
    enum: ['article', 'service'],
    default: 'article'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  isActive: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
resourceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create and export the Resource model
export default mongoose.model('Resource', resourceSchema);