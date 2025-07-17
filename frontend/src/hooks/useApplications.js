import { useState, useEffect } from 'react';
import { toast } from '../components/ui/sonner';
import { apiRequest } from '../utils/apiHelpers';
import { useAuth } from './useAuth';

// Custom hook for managing applications
export const useApplications = () => {
  const { user, token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch applications
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await apiRequest({
        method: 'GET',
        url: '/api/applications',
        headers: { Authorization: `Bearer ${token}` },
        toast,
      });
      setApplications(response.applications || []);
    } catch (error) {
      // Error is handled by apiRequest
    } finally {
      setLoading(false);
    }
  };

  // Apply to a job
  const applyToJob = async (jobId) => {
    try {
      const response = await apiRequest({
        method: 'POST',
        url: '/api/applications',
        data: { jobId },
        headers: { Authorization: `Bearer ${token}` },
        toast,
      });
      setApplications([...applications, response.application]);
      toast({
        title: 'Success',
        description: 'Application submitted successfully.',
      });
    } catch (error) {
      // Error is handled by apiRequest
    }
  };

  useEffect(() => {
    if (user && token) fetchApplications();
  }, [user, token]);

  return { applications, loading, fetchApplications, applyToJob };
};