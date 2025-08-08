import { Client, Storage } from 'appwrite';
import { config } from '../appwrite/config';

// Initialize Appwrite client
const client = new Client()
  .setEndpoint(config.endpoint)
  .setProject(config.projectId);
const storage = new Storage(client);

// Upload file to Appwrite storage (resumes, logos, or profile photos)
export const uploadFile = async (file, bucketType) => {
  let bucketId;
  switch (bucketType) {
    case 'resumes':
      bucketId = config.resumeBucketId;
      break;
    case 'logos':
      bucketId = config.logoBucketId;
      break;
    case 'profiles':
      bucketId = config.profileBucketId;
      break;
    default:
      throw new Error('Invalid bucket type');
  }
  try {
    const response = await storage.createFile(bucketId, 'unique()', file);
    return response.$id;
  } catch (error) {
    throw new Error('File upload failed: ' + error.message);
  }
};

// Get file URL from Appwrite storage
export const getFileUrl = async (fileId, bucketType) => {
  let bucketId;
  switch (bucketType) {
    case 'resumes':
      bucketId = config.resumeBucketId;
      break;
    case 'logos':
      bucketId = config.logoBucketId;
      break;
    case 'profiles':
      bucketId = config.profileBucketId;
      break;
    default:
      throw new Error('Invalid bucket type');
  }
  try {
    const file = await storage.getFile(bucketId, fileId);
    return `${config.endpoint}/storage/buckets/${bucketId}/files/${file.$id}/view?project=${config.projectId}`;
  } catch (error) {
    throw new Error('Failed to get file URL: ' + error.message);
  }
};