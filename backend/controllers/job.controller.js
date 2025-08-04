import Job from '../models/job.model.js';
import User from '../models/user.model.js';

// Create a new job (employer only)
export const createJob = async (req, res) => {
  try {
    const { title, description, location, salary, jobType, experienceLevel, skills, expiresAt } = req.body;
    const companyId = req.user.id;
    const user = await User.findById(companyId);
    if (!user || user.role !== 'employer') {
      return res.status(403).json({ message: 'Only employers can create jobs' });
    }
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
    const companyId = req.user.id;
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
      select: 'companyName companyLogoUrl industry size website',
      match: { role: 'employer', companyName: { $exists: true } },
    });
    if (!job || !job.companyId) {
      return res.status(404).json({ message: 'Job not found or invalid company data' });
    }
    res.json({ job });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Search jobs with filters
export const searchJobs = async (req, res) => {
  try {
    const { 
      keywords, 
      location, 
      jobType, 
      jobTypes, 
      experienceLevels, 
      page = 1, 
      limit = 10,
      workMode,
      department,
      companyType,
      topCompanies
    } = req.query;
    
    const query = {};
    
    if (keywords) {
      query.$text = { $search: keywords };
    }
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    if (jobType) {
      query.jobType = jobType;
    }
    if (jobTypes) {
      query.jobType = { $in: jobTypes.split(',') };
    }
    if (experienceLevels) {
      query.experienceLevel = { $in: experienceLevels.split(',') };
    }
    if (workMode) {
      query.workMode = { $in: workMode.split(',') };
    }
    if (department) {
      query.department = { $in: department.split(',') };
    }
    if (companyType) {
      query.companyType = { $in: companyType.split(',') };
    }
    if (topCompanies) {
      const companies = await User.find({
        companyName: { $in: topCompanies.split(',') },
        role: 'employer'
      }).select('_id');
      query.companyId = { $in: companies.map(c => c._id) };
    }
    
    query.expiresAt = { $gte: new Date() };
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const jobs = await Job.find(query)
      .populate('companyId', 'companyName companyLogoUrl industry size website')
      .sort({ postedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const totalJobs = await Job.countDocuments(query);
    
    res.json({
      jobs,
      totalPages: Math.ceil(totalJobs / parseInt(limit)),
      currentPage: parseInt(page),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get featured jobs
export const getFeaturedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      expiresAt: { $gte: new Date() },
      approved: true,
    })
      .populate('companyId', 'companyName companyLogoUrl industry size website')
      .sort({ postedAt: -1 })
      .limit(6);
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get employer's jobs
export const getEmployerJobs = async (req, res) => {
  try {
    const companyId = req.user.id;
    const user = await User.findById(companyId);
    if (!user || user.role !== 'employer') {
      return res.status(403).json({ message: 'Only employers can view their jobs' });
    }
    const jobs = await Job.find({ companyId })
      .populate('companyId', 'companyName companyLogoUrl industry size website')
      .sort({ postedAt: -1 });
    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update a job
export const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.user.id;
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.companyId.toString() !== companyId) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }
    const updatedJob = await Job.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    ).populate('companyId', 'companyName companyLogoUrl industry size website');
    res.json({ message: 'Job updated successfully', job: updatedJob });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};