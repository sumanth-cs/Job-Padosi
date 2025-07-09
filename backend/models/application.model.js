import mongoose from 'mongoose';

// Define the Application schema
const applicationSchema = new mongoose.Schema({
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: [true, 'Job ID is required'],
  },
  applicantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Applicant ID is required'],
  },
  resumeUrl: {
    type: String,
    required: [true, 'Resume URL is required'],
    trim: true,
    match: [/^https?:\/\/.+$/, 'Please enter a valid URL'],
  },
  coverLetter: {
    type: String,
    trim: true,
    required: [true, 'Cover letter is required'],
    minlength: [10, 'Cover letter must be at least 10 characters'],
  },
  status: {
    type: String,
    enum: ['pending', 'viewed', 'shortlisted', 'rejected', 'accepted'],
    default: 'pending',
  },
  appliedAt: {
    type: Date,
    default: Date.now,
  },
});

// Create and export the Application model
export default mongoose.model('Application', applicationSchema);