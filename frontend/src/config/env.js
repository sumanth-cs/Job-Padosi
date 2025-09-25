export const config = {
  appwriteEndpoint: import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1',
  appwriteProjectId: import.meta.env.VITE_APPWRITE_PROJECT_ID || 'your_appwrite_project_id',
  appwriteBucketId: import.meta.env.VITE_APPWRITE_BUCKET_ID || 'your_appwrite_bucket_id',
  // apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  apiUrl: import.meta.env.VITE_API_URL || 'https://jobpadosi.com/api',
};