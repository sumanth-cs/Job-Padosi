import { Client, Storage } from 'appwrite';
import { config } from '../../config/appwrite';

// Initialize Appwrite client
const client = new Client()
  .setEndpoint(config.endpoint)
  .setProject(config.projectId);

const storage = new Storage(client);

// Upload file to Appwrite storage (resumes or logos)
export const uploadFile = async (file, bucketType) => {
  const bucketId = bucketType === 'resumes' ? config.resumeBucketId : config.logoBucketId;
  try {
    const response = await storage.createFile(bucketId, 'unique()', file);
    return response.$id;
  } catch (error) {
    throw new Error('File upload failed: ' + error.message);
  }
};

// Get file URL from Appwrite storage
export const getFileUrl = async (fileId, bucketType) => {
  const bucketId = bucketType === 'resumes' ? config.resumeBucketId : config.logoBucketId;
  try {
    const file = await storage.getFile(bucketId, fileId);
    return `${config.endpoint}/storage/buckets/${bucketId}/files/${file.$id}/view?project=${config.projectId}`;
  } catch (error) {
    throw new Error('Failed to get file URL: ' + error.message);
  }
};