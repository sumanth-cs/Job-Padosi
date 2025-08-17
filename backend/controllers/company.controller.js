import User from '../models/user.model.js';
import Job from '../models/job.model.js';

export const getCompanies = async (req, res) => {
  try {
    const { page = 1, limit = 10, tags } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = {
      role: 'employer',
      companyName: { $exists: true, $ne: null },
      status: 'active',
    };
    if (tags) {
      query.tags = { $in: tags.split(',') };
    }
    const companies = await User.find(query)
      .select('companyName companyLogoUrl description industry size website socialLinks tags')
      .skip(skip)
      .limit(parseInt(limit));
    const total = await User.countDocuments(query);
    res.json({
      companies,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
    });
  } catch (error) {
    console.error('Error fetching companies:', {
      message: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

export const getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;
    const company = await User.findById(id)
      .select('companyName companyLogoUrl description industry size website socialLinks tags')
      .lean();
    if (!company || company.role !== 'employer') {
      return res.status(404).json({ message: 'Company not found' });
    }
    const jobs = await Job.find({
      companyId: id,
      approved: true,
      expiresAt: { $gte: new Date() },
    })
      .select('title jobType workMode industry skills salary location postedAt expiresAt isFeatured')
      .lean();
    res.status(200).json({ company, jobs });
  } catch (error) {
    console.error('Error fetching company details:', {
      message: error.message,
      stack: error.stack,
    });
    res.status(500).json({ message: 'Failed to fetch company details', error: error.message });
  }
};