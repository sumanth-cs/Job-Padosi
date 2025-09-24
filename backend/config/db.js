// Import Mongoose for MongoDB connection
import mongoose from 'mongoose';

// Import environment variables
import { config } from './env.js';

// Connect to MongoDB database
const connectDB = async () => {
  try {
    //console.log('Attempting to connect with URI:', config.mongoUri); // Log the URI being used
    const conn = await mongoose.connect(config.mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });
    //console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Full error details:', error); // Log full error object
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

// Export the connectDB function for use in index.js
export default connectDB;