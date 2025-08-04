// backend/controllers/company.controller.js
import User from '../models/user.model.js';

export const getCompanies = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const companies = await User.find({
      role: 'employer',
      companyName: { $exists: true, $ne: null },
      status: 'active',
    })
      .select('companyName companyLogoUrl description industry size website socialLinks')
      .skip(skip)
      .limit(parseInt(limit));
    const total = await User.countDocuments({
      role: 'employer',
      companyName: { $exists: true, $ne: null },
      status: 'active',
    });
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