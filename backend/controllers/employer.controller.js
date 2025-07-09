import Job from '../models/job.model.js';
import Application from '../models/application.model.js';

export const getEmployerAnalytics = async (req, res) => {
  try {
    const [jobsPosted, applicationsReceived] = await Promise.all([
      Job.countDocuments({ companyId: req.user.id }),
      Application.countDocuments({ jobId: { $in: await Job.find({ companyId: req.user.id }).select('_id') } }),
    ]);
    res.json({ jobsPosted, applicationsReceived });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};