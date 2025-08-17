import { useState, useCallback, useEffect } from 'react';
import { toast } from '../components/ui/sonner';
import { apiRequest } from '../utils/apiHelpers';
import { useAuth } from './useAuth';

// Custom hook for managing user profile
export const useProfile = () => {
  const { user, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch profile
  const fetchProfile = useCallback(async () => {
    if (!token) {
      setError('No token provided');
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await apiRequest({
        method: 'GET',
        url: 'profile',
        headers: { Authorization: `Bearer ${token}` },
        toast,
      });
      setProfile(response.user);
      setError(null);
    } catch (error) {
      setError(error.message || 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Update profile
  const updateProfile = useCallback(async (profileData) => {
    try {
      const response = await apiRequest({
        method: 'PUT',
        url: 'profile',
        data: profileData,
        headers: { Authorization: `Bearer ${token}` },
        toast,
      });
      setProfile(response.user);
      toast.success('Profile updated successfully.', {
        description: 'Your profile changes have been saved.',
      });
    } catch (error) {
      setError(error.message || 'Failed to update profile');
    }
  }, [token]);

  useEffect(() => {
    if (user && token && !profile && !error) {
      fetchProfile();
    }
  }, [user, token, profile, error, fetchProfile]);

  return { profile, loading, error, fetchProfile, updateProfile };
};