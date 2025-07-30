import Application from '../models/application.model.js';
import Job from '../models/job.model.js';
import User from '../models/user.model.js';

// Apply to a job (job seeker only)
export const applyJob = async (req, res) => {
  try {
    const { jobId, resumeUrl, coverLetter } = req.body;
    const applicantId = req.user.id;
    const user = await User.findById(applicantId);
    if (!user || user.role !== 'jobseeker') {
      return res.status(403).json({ message: 'Only job seekers can apply to jobs' });
    }
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (new Date(job.expiresAt) < new Date()) {
      return res.status(400).json({ message: 'Job has expired' });
    }
    const existingApplication = await Application.findOne({ jobId, applicantId });
    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied to this job' });
    }
    const application = new Application({
      jobId,
      applicantId,
      resumeUrl,
      coverLetter,
    });
    await application.save();
    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get applications (job seeker, employer, or admin)
export const getApplications = async (req, res) => {
  try {
    const { jobId, applicantId, page = 1, limit = 10 } = req.query;
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(403).json({ message: 'User not found' });
    }

    const query = {};
    const skip = (parseInt(page) - 1) * parseInt(limit);

    if (user.role === 'jobseeker') {
      // Job seekers see their own applications
      query.applicantId = userId;
      if (applicantId && applicantId !== userId) {
        return res.status(403).json({ message: 'Not authorized to view other users\' applications' });
      }
    } else if (user.role === 'employer') {
      // Employers see applications for their jobs
      const employerJobs = await Job.find({ companyId: userId }).select('_id');
      query.jobId = { $in: employerJobs.map(job => job._id) };
      if (jobId) {
        const job = await Job.findById(jobId);
        if (!job || job.companyId.toString() !== userId) {
          return res.status(403).json({ message: 'Not authorized to view applications for this job' });
        }
        query.jobId = jobId;
      }
    } else if (user.role === 'admin') {
      // Admins can see all applications
      if (jobId) query.jobId = jobId;
      if (applicantId) query.applicantId = applicantId;
    } else {
      return res.status(403).json({ message: 'Invalid role for viewing applications' });
    }

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate({
          path: 'applicantId',
          select: 'name email',
          match: { role: 'jobseeker' },
        })
        .populate({
          path: 'jobId',
          select: 'title companyId',
          populate: {
            path: 'companyId',
            select: 'companyName',
          },
        })
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Application.countDocuments(query),
    ]);

    // Filter out applications with null applicantId or jobId due to population
    const validApplications = applications.filter(
      (app) => app.applicantId && app.jobId && app.jobId.companyId
    );

    res.json({
      applications: validApplications,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
    });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update application status (employer or admin)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user || (user.role !== 'employer' && user.role !== 'admin')) {
      return res.status(403).json({ message: 'Only employers or admins can update application status' });
    }
    const application = await Application.findById(id).populate('jobId');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    if (user.role === 'employer' && application.jobId.companyId.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }
    application.status = status;
    await application.save();
    res.json({ message: 'Application status updated successfully', application });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete application (employer or admin)
export const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user || (user.role !== 'employer' && user.role !== 'admin')) {
      return res.status(403).json({ message: 'Only employers or admins can delete applications' });
    }
    const application = await Application.findById(id).populate('jobId');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    if (user.role === 'employer' && application.jobId.companyId.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to delete this application' });
    }
    await application.deleteOne();
    res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};