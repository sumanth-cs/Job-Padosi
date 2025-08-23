import Job from '../models/job.model.js';
import User from '../models/user.model.js';

export const createJob = async (req, res) => {
  try {
    const { title, description, location, salary, jobType, experienceLevel, skills, expiresAt, workMode, industry } = req.body;
    const companyId = req.user.id;
    const user = await User.findById(companyId);
    
    if (!user || user.role !== 'employer') {
      return res.status(403).json({ message: 'Only employers can create jobs' });
    }
    if (user.blacklisted) {
      return res.status(403).json({ message: 'Blacklisted companies cannot post jobs' });
    }
    
    // Validate required fields
    if (!title?.trim()) {
      return res.status(400).json({ message: 'Job title is required' });
    }
    if (!description?.trim()) {
      return res.status(400).json({ message: 'Description is required' });
    }
    if (!location?.trim()) {
      return res.status(400).json({ message: 'Location is required' });
    }
    if (!salary || parseFloat(salary) <= 0) {
      return res.status(400).json({ message: 'Salary must be a positive number' });
    }
    if (!workMode || !Array.isArray(workMode) || !workMode.length) {
      return res.status(400).json({ message: 'At least one work mode is required' });
    }
    if (!industry || !Array.isArray(industry) || !industry.length) {
      return res.status(400).json({ message: 'At least one industry is required' });
    }
    if (!experienceLevel || !Array.isArray(experienceLevel) || !experienceLevel.length) {
      return res.status(400).json({ message: 'At least one experience level is required' });
    }
    if (!skills || !Array.isArray(skills) || !skills.length) {
      return res.status(400).json({ message: 'At least one skill is required' });
    }
    if (!expiresAt || new Date(expiresAt) < new Date()) {
      return res.status(400).json({ message: 'Expiration date must be today or in the future' });
    }

    const job = new Job({
      title,
      description,
      companyId,
      location,
      salary: parseFloat(salary),
      jobType,
      experienceLevel: Array.isArray(experienceLevel) ? experienceLevel : [experienceLevel],
      skills: typeof skills === 'string' ? skills.split(',').map(s => s.trim()) : skills,
      expiresAt: new Date(expiresAt),
      workMode: Array.isArray(workMode) ? workMode : [workMode],
      industry: Array.isArray(industry) ? industry : [industry],
      approved: true, // Set to approved by default
    });
    
    await job.save();
    return res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    console.error('Error creating job:', error);
    return res.status(400).json({ message: 'Failed to create job', error: error.message });
  }
};

export const searchJobs = async (req, res) => {
  try {
    const {
      keywords,
      location,
      jobType,
      industry,
      workMode,
      experience,
      salary,
      page = 1,
      limit = 10,
    } = req.query;
    const query = { 
      approved: true, 
      expiresAt: { $gte: new Date() },
      companyId: { $nin: await User.find({ blacklisted: true }).distinct('_id') }
    };
    if (keywords) {
      query.$text = { $search: keywords };
    }
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    if (jobType && jobType !== 'all') {
      query.jobType = jobType;
    }
    if (industry) {
      const industries = Array.isArray(industry) ? industry : industry.split(',');
      query.industry = { $in: industries };
    }
    if (workMode) {
      const workModes = Array.isArray(workMode) ? workMode : workMode.split(',');
      query.workMode = { $in: workModes };
    }
    if (experience) {
      const experiences = Array.isArray(experience) ? experience : experience.split(',');
      query.experienceLevel = { $in: experiences };
    }
    if (salary) {
      const salaryRanges = Array.isArray(salary) ? salary : salary.split(',');
      const salaryConditions = salaryRanges.map(range => {
        if (range === '15+') {
          return { salary: { $gte: 1500000 } };
        }
        const [min, max] = range.split('-').map(Number);
        return { salary: { $gte: min * 100000, $lte: max ? max * 100000 : Infinity } };
      });
      query.$or = salaryConditions;
    }
    const jobs = await Job.find(query)
      .populate('companyId', 'companyName companyLogoUrl industry size website')
      .sort({ postedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();
    const totalJobs = await Job.countDocuments(query);
    const totalPages = Math.ceil(totalJobs / limit);
    return res.status(200).json({
      jobs,
      totalPages,
      currentPage: parseInt(page),
      totalJobs,
    });
  } catch (error) {
    console.error('Error searching jobs:', error);
    return res.status(500).json({ message: 'Failed to search jobs', error: error.message });
  }
};

export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('companyId', 'companyName companyLogoUrl industry size website')
      .lean();
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    const company = await User.findById(job.companyId._id);
    if (company.blacklisted) {
      return res.status(403).json({ message: 'Job not available due to blacklisted company' });
    }
    return res.status(200).json(job);
  } catch (error) {
    console.error('Error fetching job:', error);
    return res.status(500).json({ message: 'Failed to fetch job', error: error.message });
  }
};

export const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, location, salary, jobType, experienceLevel, skills, expiresAt, workMode, industry } = req.body;
    const companyId = req.user.id;
    const user = await User.findById(companyId);
    if (user.blacklisted) {
      return res.status(403).json({ message: 'Blacklisted companies cannot update jobs' });
    }
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.companyId.toString() !== companyId) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }
    
    // Validate required fields
    if (!title?.trim()) {
      return res.status(400).json({ message: 'Job title is required' });
    }
    if (!description?.trim()) {
      return res.status(400).json({ message: 'Description is required' });
    }
    if (!location?.trim()) {
      return res.status(400).json({ message: 'Location is required' });
    }
    if (!salary || parseFloat(salary) <= 0) {
      return res.status(400).json({ message: 'Salary must be a positive number' });
    }
    if (!workMode || !Array.isArray(workMode) || !workMode.length) {
      return res.status(400).json({ message: 'At least one work mode is required' });
    }
    if (!industry || !Array.isArray(industry) || !industry.length) {
      return res.status(400).json({ message: 'At least one industry is required' });
    }
    if (!experienceLevel || !Array.isArray(experienceLevel) || !experienceLevel.length) {
      return res.status(400).json({ message: 'At least one experience level is required' });
    }
    if (!skills || !Array.isArray(skills) || !skills.length) {
      return res.status(400).json({ message: 'At least one skill is required' });
    }
    if (!expiresAt || new Date(expiresAt) < new Date()) {
      return res.status(400).json({ message: 'Expiration date must be today or in the future' });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      id,
      {
        title,
        description,
        location,
        salary: parseFloat(salary),
        jobType,
        experienceLevel: Array.isArray(experienceLevel) ? experienceLevel : [experienceLevel],
        skills: typeof skills === 'string' ? skills.split(',').map(s => s.trim()) : skills,
        expiresAt: new Date(expiresAt),
        workMode: Array.isArray(workMode) ? workMode : [workMode],
        industry: Array.isArray(industry) ? industry : [industry],
      },
      { new: true }
    ).populate('companyId', 'companyName companyLogoUrl industry size website');
    return res.status(200).json({ message: 'Job updated successfully', job: updatedJob });
  } catch (error) {
    console.error('Error updating job:', error);
    return res.status(400).json({ message: 'Failed to update job', error: error.message });
  }
};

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
    await Job.findByIdAndDelete(id);
    return res.status(200).json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    return res.status(500).json({ message: 'Failed to delete job', error: error.message });
  }
};

export const getEmployerJobs = async (req, res) => {
  try {
    const companyId = req.user.id;
    const user = await User.findById(companyId);
    if (!user || user.role !== 'employer') {
      return res.status(403).json({ message: 'Only employers can view their jobs' });
    }
    if (user.blacklisted) {
      return res.status(403).json({ message: 'Blacklisted companies cannot view jobs' });
    }
    const {
      page = 1,
      limit = 10,
      sortBy = 'postedAt',
      sortOrder = 'desc',
    } = req.query;
    const query = { companyId };
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
    const jobs = await Job.find(query)
      .populate('companyId', 'companyName companyLogoUrl industry size website')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();
    const totalJobs = await Job.countDocuments(query);
    const totalPages = Math.ceil(totalJobs / limit);
    return res.status(200).json({
      jobs,
      totalPages,
      currentPage: parseInt(page),
      totalJobs,
    });
  } catch (error) {
    console.error('Error fetching employer jobs:', error);
    return res.status(500).json({ message: 'Failed to fetch employer jobs', error: error.message });
  }
};

export const getSimilarJobs = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    const similarJobs = await Job.find({
      _id: { $ne: jobId },
      $or: [
        { industry: { $in: job.industry } },
        { jobType: job.jobType },
        { skills: { $in: job.skills } },
      ],
      approved: true,
      expiresAt: { $gt: new Date() },
      companyId: { $nin: await User.find({ blacklisted: true }).distinct('_id') }
    })
      .populate('companyId', 'companyName companyLogoUrl')
      .limit(5);
    res.status(200).json({ jobs: similarJobs });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const saveJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user.savedJobs.includes(jobId)) {
      return res.status(400).json({ message: 'Job already saved' });
    }
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    const company = await User.findById(job.companyId);
    if (company.blacklisted) {
      return res.status(403).json({ message: 'Cannot save job from a blacklisted company' });
    }
    user.savedJobs.push(jobId);
    await user.save();
    res.status(200).json({ message: 'Job saved successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getFeaturedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      approved: true,
      expiresAt: { $gte: new Date() },
      companyId: { $nin: await User.find({ blacklisted: true }).distinct('_id') }
    })
      .populate('companyId', 'companyName companyLogoUrl industry size website')
      .sort({ featuredAt: -1 })
      .limit(5)
      .lean();
    res.status(200).json({ jobs });
  } catch (error) {
    console.error('Error fetching featured jobs:', error);
    res.status(500).json({ message: 'Failed to fetch featured jobs', error: error.message });
  }
};