import { useState, useEffect } from 'react';
import { toast } from '../components/ui/sonner';
import { apiRequest } from '../utils/apiHelpers';
import { useAuth } from './useAuth';

// Custom hook for managing jobs
export const useJobs = () => {
  const { user, token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch jobs
  const fetchJobs = async (query = '') => {
    try {
      setLoading(true);
      const response = await apiRequest({
        method: 'GET',
        url: `jobs${query ? `?${query}` : ''}`,
      });
      setJobs(response.jobs || []);
    } catch (error) {
      // Error is handled by apiRequest
    } finally {
      setLoading(false);
    }
  };

  // Post a job
  const postJob = async (jobData) => {
    try {
      const response = await apiRequest({
        method: 'POST',
        url: 'jobs',
        data: jobData,
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobs([...jobs, response.job]);
      toast.success('Job Posted', {
        description: 'Your job has been posted successfully.',
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      // Error is handled by apiRequest
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return { jobs, loading, fetchJobs, postJob };
};