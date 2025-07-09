export const config = {
  endpoint: 'https://cloud.appwrite.io/v1',
  projectId: 'YOUR_APPWRITE_PROJECT_ID',
  resumeBucketId: 'YOUR_RESUME_BUCKET_ID',
  logoBucketId: 'YOUR_LOGO_BUCKET_ID',
  appwriteEndpoint: import.meta.env.REACT_APP_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1',
  appwriteProjectId: import.meta.env.REACT_APP_APPWRITE_PROJECT_ID || 'your_appwrite_project_id',
  appwriteBucketId: import.meta.env.REACT_APP_APPWRITE_BUCKET_ID || 'your_appwrite_bucket_id',
};