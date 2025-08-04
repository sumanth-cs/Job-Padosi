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
    enum: ['resume-tips', 'interview-preparation', 'career-growth'],
    required: [true, 'Category is required'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create and export the Resource model
export default mongoose.model('Resource', resourceSchema);