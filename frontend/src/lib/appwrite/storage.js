import { Storage, ID } from '@appwrite.io/client';
import client from './config.js';

// Initialize Appwrite storage
const storage = new Storage(client);

// Upload a file (e.g., resume or logo) to Appwrite storage
export const uploadFile = async (file) => {
  try {
    const response = await storage.createFile(
      import.meta.env.VITE_APPWRITE_BUCKET_ID, // Your storage bucket ID
      ID.unique(),
      file
    );
    return response.$id; // Return file ID
  } catch (error) {
    console.error('Error uploading file:', error.message);
    throw error;
  }
};

// Get a file URL from Appwrite storage
export const getFileUrl = (fileId) => {
  try {
    const url = storage.getFileView(
      import.meta.env.VITE_APPWRITE_BUCKET_ID,
      fileId
    );
    return url.href; // Return the file URL
  } catch (error) {
    console.error('Error getting file URL:', error.message);
    throw error;
  }
};