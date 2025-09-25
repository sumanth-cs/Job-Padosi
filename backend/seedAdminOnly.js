import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from './config/env.js';
import User from './models/user.model.js';

const adminUser = {
  name: "Job Padosi Admin",
  email: "admin@gmail.com",
  phone: "+919999999999",
  password: "1234567890",
  role: "admin",
  status: "active",
  isVerified: true,
  bio: "System administrator for Job Padosi platform",
  profilePhotoUrl: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&h=200&fit=crop&crop=center",
  contactInfo: {
    phone: "+919876543210",
    address: "Admin Headquarters, Job Padosi"
  },
  blacklisted: false,
  createdAt: new Date()
};

const seedAdminOnly = async () => {
  try {
    console.log('👑 Starting admin user seeding...');
    
    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(config.mongoUri);
    console.log('✅ MongoDB connected successfully');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminUser.email });
    
    if (existingAdmin) {
      console.log('⚠️ Admin user already exists. Updating password and role...');
      
      // Update existing admin - only change what's necessary
      const hashedPassword = await bcrypt.hash(adminUser.password, 12);
      existingAdmin.password = hashedPassword;
      existingAdmin.role = 'admin';
      existingAdmin.status = 'active';
      existingAdmin.isVerified = true;
      existingAdmin.name = adminUser.name;
      
      await existingAdmin.save();
      console.log('✅ Admin user updated successfully');
    } else {
      // Create new admin
      console.log('👤 Creating new admin user...');
      const hashedPassword = await bcrypt.hash(adminUser.password, 12);
      
      const admin = new User({
        ...adminUser,
        password: hashedPassword
      });
      
      await admin.save();
      console.log('✅ Admin user created successfully');
    }

    console.log('\n🔐 Admin Login Credentials:');
    console.log(`- Email: ${adminUser.email}`);
    console.log(`- Password: ${adminUser.password}`);
    console.log(`- Role: ${adminUser.role}`);
    console.log('\n📝 You can now login to the admin dashboard at:');
    console.log('   http://localhost:5173/admin');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin user:', error);
    process.exit(1);
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedAdminOnly();
}

export default seedAdminOnly;