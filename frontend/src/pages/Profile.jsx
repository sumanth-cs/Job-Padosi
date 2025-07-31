import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import ProfileForm from '@/components/jobseeker/ProfileForm';
import CompanyProfileForm from '@/components/employer/CompanyProfileForm';
import { toast } from '@/components/ui/sonner';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading, fetchProfile } = useProfile();
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    if (user && !profileLoading) {
      fetchProfile();
    }
  }, [user, fetchProfile]);

  if (authLoading || profileLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="container py-12 text-center">
        <h2 className="text-2xl font-bold">Please login to view your profile</h2>
        <Button asChild className="mt-4">
          <Link to="/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-2xl">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <CardTitle>{user.name}</CardTitle>
                <p className="text-muted-foreground">{user.email}</p>
                <p className="text-sm capitalize">{user.role}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="personal">Personal Info</TabsTrigger>
                <TabsTrigger value="professional">Professional Info</TabsTrigger>
              </TabsList>
              <TabsContent value="personal">
                {user.role === 'jobseeker' ? (
                  <ProfileForm profile={profile} showDetails={false} />
                ) : (
                  <CompanyProfileForm profile={profile} showDetails={false} />
                )}
              </TabsContent>
              <TabsContent value="professional">
                {user.role === 'jobseeker' ? (
                  <ProfileForm profile={profile} showDetails={true} />
                ) : (
                  <CompanyProfileForm profile={profile} showDetails={true} />
                )}
              </TabsContent>
            </Tabs>
            {user.role === 'jobseeker' && (
              <div className="mt-4">
                <Button asChild variant="outline">
                  <Link to="/resume-builder">Go to Resume Builder</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Profile;