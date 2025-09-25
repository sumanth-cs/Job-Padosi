import bcrypt from 'bcryptjs';

export const adminUser = {
  name: "Job Padosi Admin",
  email: "admin@gmail.com",
  phone: "+919876543210",
  password: "1234567890",
  role: "admin",
  status: "active",
  isVerified: true,
  // Remove employer-specific fields since admin is not an employer
  bio: "System administrator for Job Padosi platform",
  profilePhotoUrl: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&h=200&fit=crop&crop=center",
  contactInfo: {
    phone: "+919876543210",
    address: "Admin Headquarters, Job Padosi"
  },
  blacklisted: false
};