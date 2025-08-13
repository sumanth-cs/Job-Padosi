import Job from '../models/job.model.js';
import Application from '../models/application.model.js';
import User from '../models/user.model.js';

export const getEmployerAnalytics = async (req, res) => {
  try {
    const employerId = req.user.id;
    const { startDate, endDate } = req.query;
    // Validate employer
    const user = await User.findById(employerId);
    if (!user || user.role !== 'employer') {
      return res.status(403).json({ message: 'Only employers can access analytics' });
    }
    // Jobs posted
    const jobsPosted = await Job.countDocuments({ companyId: employerId });
    // Active jobs
    const activeJobs = await Job.countDocuments({
      companyId: employerId,
      approved: true,
      expiresAt: { $gt: new Date() },
    });
    const pendingApprovals = await Job.countDocuments({
      companyId: employerId,
      approved: false,
    });
    const employerJobs = await Job.find({ companyId: employerId }).select('_id');
    const applicationsReceived = await Application.countDocuments({
      jobId: { $in: employerJobs.map((job) => job._id) },
    });
    const dateFilter = startDate && endDate
      ? { appliedAt: { $gte: new Date(startDate), $lte: new Date(endDate) } }
      : {};
    const applicationTrends = await Application.aggregate([
      {
        $match: {
          jobId: { $in: employerJobs.map((job) => job._id) },
          ...dateFilter,
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$appliedAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    res.json({
      jobsPosted,
      activeJobs,
      pendingApprovals,
      applicationsReceived,
      applicationTrends: applicationTrends || [],
    });
  } catch (error) {
    console.error('Error fetching analytics:', {
      message: error.message,
      stack: error.stack,
      employerId: req.user.id,
      query: req.query,
    });
    res.status(500).json({
      message: 'Server error',
      error: error.message,
      applicationTrends: [],
    });
  }
};

export const searchCandidates = async (req, res) => {
  try {
    const { city, skills } = req.query;
    const query = { role: 'jobseeker' };
    if (city) {
      query['contactInfo.address'] = { $regex: city, $options: 'i' };
    }
    if (skills) {
      query['skills.name'] = { $in: skills.split(',').map(s => s.trim()) };
    }
    const candidates = await User.find(query)
      .select('name email skills contactInfo isPremium premiumExpiresAt')
      .sort({ isPremium: -1, createdAt: -1 }); // Prioritize premium profiles
    res.json({ candidates });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};