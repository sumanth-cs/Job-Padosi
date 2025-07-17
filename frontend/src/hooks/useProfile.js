import { useState, useEffect } from 'react';
import { toast } from '../components/ui/sonner';
import { apiRequest } from '../utils/apiHelpers';
import { useAuth } from './useAuth';

// Custom hook for managing user profile
export const useProfile = () => {
  const { user, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch profile
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await apiRequest({
        method: 'GET',
        url: '/api/profile',
        headers: { Authorization: `Bearer ${token}` },
        toast,
      });
      setProfile(response.user);
    } catch (error) {
      // Error is handled by apiRequest
    } finally {
      setLoading(false);
    }
  };

  // Update profile
  const updateProfile = async (profileData) => {
    try {
      const response = await apiRequest({
        method: 'PUT',
        url: '/api/profile',
        data: profileData,
        headers: { Authorization: `Bearer ${token}` },
        toast,
      });
      setProfile(response.user);
      toast({
        title: 'Success',
        description: 'Profile updated successfully.',
      });
    } catch (error) {
      // Error is handled by apiRequest
    }
  };

  useEffect(() => {
    if (user && token) fetchProfile();
  }, [user, token]);

  return { profile, loading, fetchProfile, updateProfile };
};