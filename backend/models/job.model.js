import mongoose from 'mongoose';

// Define the Job schema
const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    minlength: [3, 'Job title must be at least 3 characters'],
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    trim: true,
    minlength: [10, 'Job description must be at least 10 characters'],
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Company ID is required'],
    // validate: {
    //   validator: async function (id) {
    //     const user = await mongoose.model('User').findById(id);
    //     return user && user.role === 'employer' && user.companyName;
    //   },
    //   message: 'Invalid company ID or missing company name',
    // },
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
  },
  salary: {
    type: Number,
    required: [true, 'Salary is required'],
    min: [0, 'Salary cannot be negative'],
  },
  jobType: {
    type: String,
    enum: ['full-time', 'part-time', 'contract'],
    required: [true, 'Job type is required'],
  },
  experienceLevel: {
    type: String,
    enum: ['entry', 'mid', 'senior'],
    required: [true, 'Experience level is required'],
  },
  skills: {
    type: [String],
    required: [true, 'Skills are required'],
    validate: {
      validator: (arr) => arr.length > 0,
      message: 'At least one skill is required',
    },
  },
  postedAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    required: [true, 'Expiration date is required'],
  },
});

// Create text index for efficient search on title, description, and skills
jobSchema.index({ title: 'text', description: 'text', skills: 'text' });

// Create and export the Job model
export default mongoose.model('Job', jobSchema);