import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useToast } from '../components/ui/sonner';
import { useAuth } from '../hooks/useAuth';
import ProfileForm from '../components/jobseeker/ProfileForm';
import CompanyProfileForm from '../components/employer/CompanyProfileForm';
import { getProfile } from '../api/profiles';

// Profile page with role-based tabs for job seekers or employers
function Profile() {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      try {
        const data = await getProfile();
        setProfile(data.user);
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
    fetchProfile();
  }, [user, toast]);

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Unauthorized</div>;
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl mx-auto"
      >
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">
              {user.role === 'jobseeker' ? 'Job Seeker Profile' : 'Company Profile'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="personal" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="personal">Personal Info</TabsTrigger>
                <TabsTrigger value="details">
                  {user.role === 'jobseeker' ? 'Skills & Experience' : 'Company Details'}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="personal">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {user.role === 'jobseeker' ? (
                    <ProfileForm profile={profile} />
                  ) : (
                    <CompanyProfileForm profile={profile} />
                  )}
                </motion.div>
              </TabsContent>
              <TabsContent value="details">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {user.role === 'jobseeker' ? (
                    <ProfileForm profile={profile} showDetails />
                  ) : (
                    <CompanyProfileForm profile={profile} showDetails />
                  )}
                </motion.div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Profile;