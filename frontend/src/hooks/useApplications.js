import { useState, useEffect } from 'react';
import { toast } from '../components/ui/sonner';
import { apiRequest } from '../utils/apiHelpers';
import { useAuth } from './useAuth';

export const useApplications = () => {
  const { user, token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    if (!user || !token) return;
    try {
      setLoading(true);
      const query = user.role === 'jobseeker' ? { applicantId: user._id } : {};
      const response = await apiRequest({
        method: 'GET',
        url: `applications?${new URLSearchParams(query).toString()}`,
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

  const applyToJob = async (jobId, applicationData) => {
    try {
      const response = await apiRequest({
        method: 'POST',
        url: 'applications',
        data: { jobId, ...applicationData },
        headers: { Authorization: `Bearer ${token}` },
        toast,
      });
      setApplications([...applications, response.application]);
      toast.success('Application submitted successfully.', {
        action: { label: 'Close', onClick: () => {} },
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