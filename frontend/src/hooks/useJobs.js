import { useState, useEffect } from 'react';
import { toast } from '../components/ui/sonner';
import axios from 'axios';
import { useAuth } from './useAuth';

// Custom hook for managing jobs
export const useJobs = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  

  // Fetch jobs
  const fetchJobs = async (query = '') => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/jobs${query ? `?query=${query}` : ''}`);
      setJobs(response.data.jobs);
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load jobs.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Post a job
  const postJob = async (jobData) => {
    try {
      const response = await axios.post('/api/jobs', jobData, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setJobs([...jobs, response.data.job]);
      toast({
        title: 'Success',
        description: 'Job posted successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to post job.',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return { jobs, loading, fetchJobs, postJob };
};