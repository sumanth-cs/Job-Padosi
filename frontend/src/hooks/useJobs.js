import { useState, useEffect } from 'react';
import { toast } from '../components/ui/sonner';
import { apiRequest } from '../utils/apiHelpers';
import { useAuth } from './useAuth';

export const useJobs = () => {
  const { user, token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);

  const fetchJobs = async (filters = {}) => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (filters.query) queryParams.set('keywords', filters.query);
      if (filters.location) queryParams.set('location', filters.location);
      if (filters.jobType) queryParams.set('jobType', filters.jobType);
      if (filters.jobTypes) queryParams.set('jobTypes', filters.jobTypes.join(','));
      if (filters.experienceLevels) queryParams.set('experienceLevels', filters.experienceLevels.join(','));
      if (filters.page) queryParams.set('page', filters.page);
      queryParams.set('limit', filters.limit || 10);
      
      const response = await apiRequest({
        method: 'GET',
        url: `jobs?${queryParams.toString()}`,
      });
      setJobs(response.jobs || []);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      // Error is handled by apiRequest
    } finally {
      setLoading(false);
    }
  };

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

  return { jobs, loading, totalPages, fetchJobs, postJob };
};