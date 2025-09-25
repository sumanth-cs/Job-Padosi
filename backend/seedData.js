// import mongoose from 'mongoose';
// import bcrypt from 'bcryptjs';
// import { config } from './config/env.js';
// import User from './models/user.model.js';
// import Job from './models/job.model.js';
// import { dummyUsers, dummyJobs } from './dummy-data.js';

// const seedData = async () => {
//   try {
//     //console.log('🌱 Starting data seeding...');
    
//     // Connect to MongoDB
//     //console.log('📡 Connecting to MongoDB...');
//     await mongoose.connect(config.mongoUri);
//     //console.log('✅ MongoDB connected successfully');

//     // Clear existing data
//     //console.log('🗑️ Clearing existing data...');
//     await User.deleteMany({});
//     await Job.deleteMany({});
//     //console.log('✅ Existing data cleared');

//     // Hash passwords and create users
//     //console.log('👥 Creating users...');
//     const createdUsers = [];
    
//     for (const userData of dummyUsers) {
//       const hashedPassword = await bcrypt.hash(userData.password, 12);
//       const user = new User({
//         ...userData,
//         password: hashedPassword
//       });
//       const savedUser = await user.save();
//       createdUsers.push(savedUser);
//       //console.log(`✅ Created user: ${userData.name}`);
//     }

//     // Get employer users for job assignments
//     const employerUsers = createdUsers.filter(user => user.role === 'employer');
    
//     // Create jobs with proper companyId references
//     //console.log('💼 Creating jobs...');
//     for (let i = 0; i < dummyJobs.length; i++) {
//       const jobData = dummyJobs[i];
//       const companyUser = employerUsers[i % employerUsers.length]; // Distribute jobs among companies
      
//       const job = new Job({
//         ...jobData,
//         companyId: companyUser._id
//       });
      
//       await job.save();
//       //console.log(`✅ Created job: ${jobData.title} for ${companyUser.companyName}`);
//     }

//     //console.log('🎉 Data seeding completed successfully!');
//     //console.log(`📊 Created ${createdUsers.length} users and ${dummyJobs.length} jobs`);
    
//     // Display created data summary
//     //console.log('\n📈 Summary:');
//     //console.log(`- Employers: ${employerUsers.length}`);
//     //console.log(`- Jobseekers: ${createdUsers.length - employerUsers.length}`);
//     //console.log(`- Active Jobs: ${dummyJobs.length}`);
    
//     process.exit(0);
//   } catch (error) {
//     console.error('❌ Error seeding data:', error);
//     process.exit(1);
//   }
// };

// // Run if called directly
// if (import.meta.url === `file://${process.argv[1]}`) {
//   seedData();
// }

// export default seedData;

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from './config/env.js';
import User from './models/user.model.js';
import Job from './models/job.model.js';
import { dummyUsers, dummyJobs } from './dummy-data.js';

const seedData = async () => {
  try {
    console.log('🌱 Starting data seeding...');
    
    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(config.mongoUri);
    console.log('✅ MongoDB connected successfully');

    // Clear existing data (except admin)
    console.log('🗑️ Clearing existing data (preserving admin users)...');
    await User.deleteMany({ role: { $ne: 'admin' } }); // Keep admin users
    await Job.deleteMany({});
    console.log('✅ Existing data cleared (admin users preserved)');

    // Hash passwords and create users
    console.log('👥 Creating users...');
    const createdUsers = [];
    
    for (const userData of dummyUsers) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      const savedUser = await user.save();
      createdUsers.push(savedUser);
      console.log(`✅ Created user: ${userData.name}`);
    }

    // Get employer users for job assignments
    const employerUsers = createdUsers.filter(user => user.role === 'employer');
    
    // Create jobs with proper companyId references
    console.log('💼 Creating jobs...');
    for (let i = 0; i < dummyJobs.length; i++) {
      const jobData = dummyJobs[i];
      const companyUser = employerUsers[i % employerUsers.length];
      
      const job = new Job({
        ...jobData,
        companyId: companyUser._id
      });
      
      await job.save();
      console.log(`✅ Created job: ${jobData.title} for ${companyUser.companyName}`);
    }

    console.log('🎉 Data seeding completed successfully!');
    console.log(`📊 Created ${createdUsers.length} users and ${dummyJobs.length} jobs`);
    
    // Display created data summary
    console.log('\n📈 Summary:');
    const adminCount = await User.countDocuments({ role: 'admin' });
    console.log(`- Admin Users: ${adminCount}`);
    console.log(`- Employers: ${employerUsers.length}`);
    console.log(`- Jobseekers: ${createdUsers.filter(u => u.role === 'jobseeker').length}`);
    console.log(`- Active Jobs: ${dummyJobs.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedData();
}

export default seedData;