import Report from '../models/report.model.js';
import Job from '../models/job.model.js';
import User from '../models/user.model.js';
import { body, validationResult } from 'express-validator';

// Validation middleware for report submission
export const validateReport = [
  body('reason')
    .isIn(['fake_job', 'scam', 'inappropriate_content', 'other'])
    .withMessage('Invalid report reason'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Submit a report (job seeker only)
export const submitReport = async (req, res) => {
  try {
    const { jobId, companyId, reason, description } = req.body;
    const reportedBy = req.user.id;

    const user = await User.findById(reportedBy);
    if (!user || user.role !== 'jobseeker') {
      return res.status(403).json({ message: 'Only job seekers can submit reports' });
    }

    if (!jobId && !companyId) {
      return res.status(400).json({ message: 'Either jobId or companyId is required' });
    }

    if (jobId) {
      const job = await Job.findById(jobId);
      if (!job) {
        return res.status(404).json({ message: 'Job not found' });
      }
    }

    if (companyId) {
      const company = await User.findById(companyId);
      if (!company || company.role !== 'employer') {
        return res.status(404).json({ message: 'Company not found' });
      }
    }

    const report = new Report({
      jobId,
      companyId,
      reportedBy,
      reason,
      description,
    });

    await report.save();
    res.status(201).json({ message: 'Report submitted successfully', report });
  } catch (error) {
    console.error('Error submitting report:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};