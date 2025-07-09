import { useState, useEffect } from 'react';
import { toast } from '../components/ui/sonner';
import axios from 'axios';
import { useAuth } from './useAuth';

// Custom hook for managing applications
export const useApplications = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  

  // Fetch applications
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/applications', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setApplications(response.data.applications);
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load applications.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Apply to a job
  const applyToJob = async (jobId) => {
    try {
      const response = await axios.post(
        '/api/applications',
        { jobId },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setApplications([...applications, response.data.application]);
      toast({
        title: 'Success',
        description: 'Application submitted successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit application.',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    if (user) fetchApplications();
  }, [user]);

  return { applications, loading, fetchApplications, applyToJob };
};