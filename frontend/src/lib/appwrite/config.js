import { Client } from '@appwrite.io/client';

// Appwrite configuration for Job Padosi frontend
const client = new Client()
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT) // Appwrite API endpoint
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID); // Your project ID

// Export the configured Appwrite client
export default client;