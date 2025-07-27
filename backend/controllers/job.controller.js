import Job from '../models/job.model.js';
import User from '../models/user.model.js';

// Create a new job (employer only)
export const createJob = async (req, res) => {
  try {
    const { title, description, location, salary, jobType, experienceLevel, skills, expiresAt } = req.body;
    const companyId = req.user.id; // From auth middleware

    // Verify user is an employer
    const user = await User.findById(companyId);
    if (!user || user.role !== 'employer') {
      return res.status(403).json({ message: 'Only employers can create jobs' });
    }

    // Create new job
    const job = new Job({
      title,
      description,
      companyId,
      location,
      salary,
      jobType,
      experienceLevel,
      skills,
      expiresAt,
    });

    await job.save();

    res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a job (employer only)
export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.user.id; // From auth middleware

    // Find job and verify ownership
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.companyId.toString() !== companyId) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await job.deleteOne();
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get a job by ID
export const getJobById = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findById(id).populate({
      path: 'companyId',
      select: 'companyName industry size website',
      match: { role: 'employer', companyName: { $exists: true } }, // Ensure valid employer
    });

    if (!job || !job.companyId) {
      return res.status(404).json({ message: 'Job not found or invalid company data' });
    }

    res.json({ job });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Search jobs with filters (keywords, location, jobType, skills)
export const searchJobs = async (req, res) => {
  try {
    const { keywords, location, jobType, skills } = req.query;
    const query = {};

    // Add text search for keywords
    if (keywords) {
      query.$text = { $search: keywords };
    }

    // Add filters
    if (location) query.location = { $regex: location, $options: 'i' };
    if (jobType) query.jobType = jobType;
    if (skills) query.skills = { $in: skills.split(',') };

    // Only return non-expired jobs
    query.expiresAt = { $gte: new Date() };

    const jobs = await Job.find(query)
      .populate('companyId', 'companyName')
      .sort({ postedAt: -1 });

    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get featured jobs
export const getFeaturedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      expiresAt: { $gte: new Date() },
      // Add criteria for featured jobs (e.g., based on recent posts or a featured flag)
    })
      .populate('companyId', 'companyName')
      .sort({ postedAt: -1 })
      .limit(6); // Limit to 6 featured jobs, as used in FeaturedJobs.jsx

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add this new controller function
export const getEmployerJobs = async (req, res) => {
  try {
    const companyId = req.user.id;
    const jobs = await Job.find({ companyId })
      .sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update the updateJob controller to include proper validation
export const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.user.id;

    // Find job and verify ownership
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.companyId.toString() !== companyId) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    // Update job with validation
    const updatedJob = await Job.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    ).populate('companyId', 'companyName');

    res.json({ message: 'Job updated successfully', job: updatedJob });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};