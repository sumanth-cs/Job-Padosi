import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import ProfileForm from '@/components/jobseeker/ProfileForm';
import CompanyProfileForm from '@/components/employer/CompanyProfileForm';
import { toast } from '@/components/ui/sonner';
import { Link } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { Client, Storage } from 'appwrite';
import { config } from '@/config/env';
import { getProfile, updateProfile } from '@/api/profiles';
import { Loader2, CheckCircle, Mail, Phone, AlertCircle } from 'lucide-react';

const client = new Client()
  .setEndpoint(config.appwriteEndpoint)
  .setProject(config.appwriteProjectId);
const storage = new Storage(client);

const formatDate = (dateString) => {
  if (!dateString) return 'Present';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

const Profile = () => {
  const { user, loading: authLoading, token } = useAuth();
  const { profile, loading: profileLoading, error, fetchProfile } = useProfile();
  const [activeTab, setActiveTab] = useState('personal');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpType, setOtpType] = useState(null);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user && token && !profile && !error) {
      fetchProfile();
    }
  }, [user, token, profile, error, fetchProfile]);

  useEffect(() => {
    if (error) {
      toast.error('Failed to load profile', {
        description: error,
        action: { label: 'Retry', onClick: () => fetchProfile() },
      });
    }
  }, [error, fetchProfile]);

  useEffect(() => {
    if (profile && user.role === 'jobseeker') {
      let completion = 0;
      if (profile.name) completion += 20;
      if (profile.bio) completion += 15;
      if (profile.contactInfo?.phone || profile.contactInfo?.address || profile.contactInfo?.website) completion += 15;
      if (profile.skills?.length > 0) completion += 15;
      if (profile.education?.length > 0) completion += 15;
      if (profile.experience?.length > 0) completion += 15;
      if (profile.isVerified) completion += 25;
      setProfileCompletion(completion);
    }
  }, [profile, user]);

  const handleRequestOtp = async (type) => {
    setIsVerifying(true);
    setOtpType(type);
    setErrors({});
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/auth/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ [type]: profile[type] }),
      });
      toast.success(`OTP sent to your ${type}`, {
        description: `Check your ${type} for the OTP.`,
      });
    } catch (error) {
      setErrors({ [type]: error.message || `Failed to send ${type} OTP` });
      toast.error(`Failed to send ${type} OTP`, {
        description: error.message || 'Please try again.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerifyOtp = async () => {
    setIsVerifying(true);
    setErrors({});
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          [otpType]: profile[otpType],
          otp,
          type: otpType,
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Invalid OTP');
      }
      await updateProfile({ isVerified: true }, token);
      toast.success(`${otpType.charAt(0).toUpperCase() + otpType.slice(1)} verified`, {
        description: `Your ${otpType} has been successfully verified.`,
      });
      fetchProfile();
      setOtp('');
      setOtpType(null);
    } catch (error) {
      setErrors({ otp: 'Invalid OTP' });
      toast.error('Invalid OTP', {
        description: 'Please enter a valid OTP or request a new one.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const generatePDF = async () => {
    try {
      setIsLoading(true);
      const response = await getProfile(token);
      const data = response.user;
      const doc = new jsPDF();
      let y = 20;

      // Header
      doc.setFontSize(20);
      doc.text(data.name || 'N/A', 20, y);
      if (data.isVerified) {
        doc.setFontSize(12);
        doc.setTextColor(0, 128, 0);
        doc.text('✔ Verified', 150, y);
        doc.setTextColor(0, 0, 0);
      }
      y += 10;

      // Contact Info
      doc.setFontSize(10);
      doc.text(
        [
          data.contactInfo?.phone || '',
          data.contactInfo?.address || '',
          data.contactInfo?.website || '',
          data.email || '',
          data.socialLinks?.linkedin || '',
          data.socialLinks?.github || '',
          data.socialLinks?.twitter || '',
        ].filter(Boolean).join(' | '),
        20,
        y
      );
      y += 10;

      // Professional Summary
      if (data.bio) {
        doc.setFontSize(14);
        doc.text('Professional Summary', 20, y);
        y += 7;
        doc.setFontSize(10);
        doc.text(doc.splitTextToSize(data.bio, 170), 20, y);
        y += doc.splitTextToSize(data.bio, 170).length * 5 + 5;
      }

      // Skills
      if (data.skills?.length) {
        doc.setFontSize(14);
        doc.text('Skills', 20, y);
        y += 7;
        doc.setFontSize(10);
        data.skills.forEach((skill) => {
          doc.text(`- ${skill.name} (${skill.proficiency})`, 25, y);
          y += 5;
        });
        y += 5;
      }

      // Education
      if (data.education?.length) {
        doc.setFontSize(14);
        doc.text('Education', 20, y);
        y += 7;
        doc.setFontSize(10);
        data.education.forEach((edu) => {
          doc.text(`${edu.degree}`, 25, y);
          y += 5;
          doc.text(`${edu.institution}`, 25, y);
          y += 5;
          doc.text(`${formatDate(edu.startDate)} - ${formatDate(edu.endDate)}`, 25, y);
          y += 5;
          if (edu.description) {
            doc.text(doc.splitTextToSize(edu.description, 160), 25, y);
            y += doc.splitTextToSize(edu.description, 160).length * 5 + 2;
          }
          y += 3;
        });
        y += 5;
      }

      // Experience
      if (data.experience?.length) {
        doc.setFontSize(14);
        doc.text('Experience', 20, y);
        y += 7;
        doc.setFontSize(10);
        data.experience.forEach((exp) => {
          doc.text(`${exp.jobTitle} at ${exp.company}`, 25, y);
          y += 5;
          doc.text(`${formatDate(exp.startDate)} - ${formatDate(exp.endDate)}`, 25, y);
          y += 5;
          if (exp.description) {
            doc.text(doc.splitTextToSize(exp.description, 160), 25, y);
            y += doc.splitTextToSize(exp.description, 160).length * 5 + 2;
          }
          y += 3;
        });
      }

      // Save PDF
      doc.save(`${data.name || 'profile'}_resume.pdf`);
      toast.success('Resume downloaded', {
        description: 'Your resume has been generated and downloaded.',
      });
    } catch (error) {
      toast.error('Failed to generate resume', {
        description: error.message || 'Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || profileLoading) {
    return (
      <div className="container flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container flex items-center justify-center min-h-screen">
        <Card className="p-6">
          <p className="text-center text-gray-600">Please <Link to="/login" className="text-blue-600 hover:underline">log in</Link> to view your profile.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-12 min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="max-w-4xl mx-auto"
      >
        <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="relative">
            <CardTitle className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              {profile?.name || 'Your Profile'}
              {profile?.isVerified && (
                <CheckCircle className="h-6 w-6 text-green-500" title="Verified Account" />
              )}
            </CardTitle>
            {user.role === 'jobseeker' && (
              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Profile Completion</span>
                  <span className="text-sm font-semibold text-blue-600">{profileCompletion}%</span>
                </div>
                <Progress value={profileCompletion} className="mt-2" />
                {profileCompletion < 100 && (
                  <p className="text-xs text-gray-500 mt-2">
                    Complete your profile to increase visibility to employers!
                  </p>
                )}
              </div>
            )}
          </CardHeader>
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-gray-100 rounded-lg p-1 mb-6">
                <TabsTrigger value="personal" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md">Personal</TabsTrigger>
                <TabsTrigger value="professional" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md">Professional</TabsTrigger>
                <TabsTrigger value="verification" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md">Verification</TabsTrigger>
              </TabsList>
              <TabsContent value="personal">
                {user.role === 'jobseeker' ? (
                  <ProfileForm profile={profile} onUpdate={fetchProfile} />
                ) : (
                  <CompanyProfileForm profile={profile} onUpdate={fetchProfile} />
                )}
              </TabsContent>
              <TabsContent value="professional">
                {user.role === 'jobseeker' ? (
                  <div className="space-y-6">
                    <ProfileForm profile={profile} onUpdate={fetchProfile} section="professional" />
                    <Button
                      onClick={generatePDF}
                      disabled={isLoading}
                      className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-all duration-300"
                    >
                      {isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'Download Resume as PDF'}
                    </Button>
                  </div>
                ) : (
                  <CompanyProfileForm profile={profile} onUpdate={fetchProfile} section="professional" />
                )}
              </TabsContent>
              <TabsContent value="verification">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Mail className="h-5 w-5 text-gray-600" />
                        <span className="text-sm font-medium text-gray-700">Email: {profile?.email || 'Not set'}</span>
                        {profile?.isVerified && profile?.email && (
                          <CheckCircle className="h-5 w-5 text-green-500" title="Email Verified" />
                        )}
                      </div>
                      {!profile?.isVerified && profile?.email && (
                        <Button
                          onClick={() => handleRequestOtp('email')}
                          disabled={isVerifying}
                          className="bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300"
                        >
                          {isVerifying && otpType === 'email' ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Verify Email'}
                        </Button>
                      )}
                    </div>
                    <AnimatePresence>
                      {errors.email && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-red-500 text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.email}
                        </motion.p>
                      )}
                    </AnimatePresence>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Phone className="h-5 w-5 text-gray-600" />
                        <span className="text-sm font-medium text-gray-700">Phone: {profile?.phone || 'Not set'}</span>
                        {profile?.isVerified && profile?.phone && (
                          <CheckCircle className="h-5 w-5 text-green-500" title="Phone Verified" />
                        )}
                      </div>
                      {!profile?.isVerified && profile?.phone && (
                        <Button
                          onClick={() => handleRequestOtp('phone')}
                          disabled={isVerifying}
                          className="bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300"
                        >
                          {isVerifying && otpType === 'phone' ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Verify Phone'}
                        </Button>
                      )}
                    </div>
                    <AnimatePresence>
                      {errors.phone && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-red-500 text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.phone}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  {profile?.isVerified && (
                    <div className="bg-green-50 p-4 rounded-md flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <span className="text-sm text-green-700">Your account is verified!</span>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>

      <Dialog open={otpType !== null} onOpenChange={() => setOtpType(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Verify {otpType?.charAt(0).toUpperCase() + otpType?.slice(1)}</DialogTitle>
            <DialogDescription>
              Enter the OTP sent to your {otpType} to verify your account and receive a verification badge.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className={`w-full transition-all duration-300 ${errors.otp ? 'border-red-500 ring-2 ring-red-200' : ''}`}
              />
              {otp && !errors.otp && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                </div>
              )}
            </div>
            <AnimatePresence>
              {errors.otp && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-red-500 text-xs mt-1 flex items-center gap-1"
                >
                  <AlertCircle className="h-4 w-4" /> {errors.otp}
                </motion.p>
              )}
            </AnimatePresence>
            <Button
              onClick={handleVerifyOtp}
              disabled={isVerifying || !otp}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300"
            >
              {isVerifying ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Verify OTP'}
            </Button>
            <Button
              onClick={() => handleRequestOtp(otpType)}
              disabled={isVerifying}
              variant="outline"
              className="w-full"
            >
              Resend OTP
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Profile;