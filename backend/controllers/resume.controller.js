import User from '../models/user.model.js';

export const generateResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select(
      'name email bio contactInfo skills education experience projects certifications socialLinks'
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    console.error('Error fetching resume data:', error);
    res.status(500).json({ message: 'Failed to fetch resume data', error: error.message });
  }
};