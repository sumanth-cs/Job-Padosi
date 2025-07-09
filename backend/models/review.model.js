import mongoose from 'mongoose';

// Define the Review schema
const reviewSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Company ID is required'],
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
  },
  comment: {
    type: String,
    trim: true,
    required: [true, 'Comment is required'],
    minlength: [1, 'Comment cannot be empty'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create and export the Review model
export default mongoose.model('Review', reviewSchema);