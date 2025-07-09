import { useState, useEffect } from 'react';
import { toast } from '../components/ui/sonner';
import axios from 'axios';
import { useAuth } from './useAuth';

// Custom hook for managing user profile
export const useProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  

  // Fetch profile
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/profile', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setProfile(response.data.user);
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load profile.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Update profile
  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put('/api/profile', profileData, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setProfile(response.data.user);
      toast({
        title: 'Success',
        description: 'Profile updated successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update profile.',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  return { profile, loading, fetchProfile, updateProfile };
};