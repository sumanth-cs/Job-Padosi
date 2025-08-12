import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { uploadFile, getFileUrl } from '@/lib/appwrite/storage';
import { Loader2, CheckCircle, Mail, Phone, AlertCircle, Camera, Download, Briefcase, Building } from 'lucide-react';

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
    if (profile) {
      let completion = 0;
      if (user.role === 'jobseeker') {
        if (profile.name) completion += 15;
        if (profile.bio) completion += 10;
        if (profile.contactInfo?.phone || profile.contactInfo?.address || profile.contactInfo?.website) completion += 10;
        if (profile.skills?.length > 0) completion += 10;
        if (profile.education?.length > 0) completion += 10;
        if (profile.experience?.length > 0) completion += 10;
        if (profile.projects?.length > 0) completion += 10;
        if (profile.certifications?.length > 0) completion += 10;
        if (profile.profilePhotoUrl) completion += 10;
        if (profile.isVerified) completion += 15;
        if (profile.verified) completion += 10; // Add for verified profiles
      } else if (user.role === 'employer') {
        if (profile.companyName) completion += 20;
        if (profile.description) completion += 15;
        if (profile.industry) completion += 15;
        if (profile.size) completion += 15;
        if (profile.website || profile.socialLinks?.linkedin || profile.socialLinks?.twitter) completion += 15;
        if (profile.companyLogoUrl) completion += 20;
      }
      setProfileCompletion(completion);
    }
  }, [profile, user]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      toast.error('Invalid file type', { description: 'Please upload a PNG or JPEG image.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large', { description: 'Image must be less than 5MB.' });
      return;
    }
    setIsLoading(true);
    try {
      const fileId = await uploadFile(file, user.role === 'jobseeker' ? 'profiles' : 'logos');
      const fileUrl = await getFileUrl(fileId, user.role === 'jobseeker' ? 'profiles' : 'logos');
      const field = user.role === 'jobseeker' ? 'profilePhotoUrl' : 'companyLogoUrl';
      await updateProfile({ [field]: fileUrl }, token);
      toast.success('Photo uploaded', { description: 'Your profile photo has been updated.' });
      fetchProfile();
    } catch (error) {
      toast.error('Failed to upload photo', { description: error.message || 'Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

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
      toast.error(`Failed to send ${type} OTP`, { description: error.message || 'Please try again.' });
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
      toast.error('Invalid OTP', { description: 'Please enter a valid OTP or request a new one.' });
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
      if (data.profilePhotoUrl || data.companyLogoUrl) {
        try {
          const imgUrl = data.profilePhotoUrl || data.companyLogoUrl;
          const img = new Image();
          img.crossOrigin = 'Anonymous';
          img.src = imgUrl;
          await new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = () => resolve();
          });
          doc.addImage(img, 'PNG', 20, y, 30, 30);
          y += 35;
        } catch (error) {
          console.warn('Failed to add image to PDF:', error);
        }
      }
      doc.setFontSize(20);
      doc.text(data.name || data.companyName || 'N/A', 20, y);
      if (data.isVerified) {
        doc.setFontSize(12);
        doc.setTextColor(0, 128, 0);
        doc.text('✔ Verified', 150, y);
        doc.setTextColor(0, 0, 0);
      }
      y += 10;
      doc.setFontSize(10);
      const contactInfo = [
        data.contactInfo?.phone || '',
        data.contactInfo?.address || '',
        data.contactInfo?.website || '',
        data.email || '',
        data.socialLinks?.linkedin || '',
        data.socialLinks?.github || '',
        data.socialLinks?.twitter || '',
      ].filter(Boolean).join(' | ');
      doc.text(doc.splitTextToSize(contactInfo, 170), 20, y);
      y += 10;
      if (user.role === 'jobseeker') {
        if (data.bio) {
          doc.setFontSize(14);
          doc.text('Professional Summary', 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(doc.splitTextToSize(data.bio, 170), 20, y);
          y += doc.splitTextToSize(data.bio, 170).length * 5 + 5;
        }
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
        if (data.experience?.length) {
          doc.setFontSize(14);
          doc.text('Experience', 20, y);
          y += 7;
          doc.setFontSize(10);
          data.experience.forEach((exp) => {
            doc.text(`${exp.title} at ${exp.company}`, 25, y);
            y += 5;
            doc.text(`${exp.location || 'N/A'}`, 25, y);
            y += 5;
            doc.text(`${formatDate(exp.startDate)} - ${formatDate(exp.endDate)}`, 25, y);
            y += 5;
            if (exp.description) {
              doc.text(doc.splitTextToSize(exp.description, 160), 25, y);
              y += doc.splitTextToSize(exp.description, 160).length * 5 + 2;
            }
            y += 3;
          });
          y += 5;
        }
        if (data.projects?.length) {
          doc.setFontSize(14);
          doc.text('Projects', 20, y);
          y += 7;
          doc.setFontSize(10);
          data.projects.forEach((proj) => {
            doc.text(`${proj.title}${proj.link ? ` [${proj.link}]` : ''}`, 25, y);
            y += 5;
            doc.text(`${formatDate(proj.startDate)} - ${formatDate(proj.endDate)}`, 25, y);
            y += 5;
            if (proj.description) {
              doc.text(doc.splitTextToSize(proj.description, 160), 25, y);
              y += doc.splitTextToSize(proj.description, 160).length * 5 + 2;
            }
            y += 3;
          });
          y += 5;
        }
        if (data.certifications?.length) {
          doc.setFontSize(14);
          doc.text('Certifications', 20, y);
          y += 7;
          doc.setFontSize(10);
          data.certifications.forEach((cert) => {
            doc.text(`${cert.name}${cert.credentialUrl ? ` [${cert.credentialUrl}]` : ''}`, 25, y);
            y += 5;
            doc.text(`${cert.issuer}, ${formatDate(cert.issueDate)}`, 25, y);
            y += 5;
            if (cert.credentialId) {
              doc.text(`ID: ${cert.credentialId}`, 25, y);
              y += 5;
            }
            y += 3;
          });
        }
      } else {
        if (data.description) {
          doc.setFontSize(14);
          doc.text('Company Description', 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(doc.splitTextToSize(data.description, 170), 20, y);
          y += doc.splitTextToSize(data.description, 170).length * 5 + 5;
        }
        if (data.industry || data.size || data.website) {
          doc.setFontSize(14);
          doc.text('Company Details', 20, y);
          y += 7;
          doc.setFontSize(10);
          if (data.industry) {
            doc.text(`Industry: ${data.industry}`, 25, y);
            y += 5;
          }
          if (data.size) {
            doc.text(`Size: ${data.size} employees`, 25, y);
            y += 5;
          }
          if (data.website) {
            doc.text(`Website: ${data.website}`, 25, y);
            y += 5;
          }
          if (data.tags?.length) {
            doc.text(`Tags: ${data.tags.join(', ')}`, 25, y);
            y += 5;
          }
        }
      }
      const pdfBlob = doc.output('blob');
      const file = new File([pdfBlob], `${user.id}_resume.pdf`, { type: 'application/pdf' });
      const fileId = await uploadFile(file, 'resumes');
      const resumeUrl = await getFileUrl(fileId, 'resumes');
      await updateProfile({ resumeUrl }, token);
      doc.save(`${data.name || data.companyName || 'profile'}_resume.pdf`);
      toast.success('Resume downloaded', { description: 'Your resume has been generated, uploaded, and downloaded.' });
    } catch (error) {
      toast.error('Failed to generate resume', { description: error.message || 'Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary text-lg font-medium">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Please <Link to="/login" className="text-primary hover:underline">log in</Link> to view your profile.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="max-w-4xl mx-auto"
      >
        <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm rounded-2xl">
          <CardHeader className="relative">
            <div className="flex items-center gap-4">
              <div className="relative flex items-center gap-2">
                <Avatar className="h-20 w-20 ring-2 ring-blue-200 rounded-full">
                  <AvatarImage
                    src={profile?.profilePhotoUrl || profile?.companyLogoUrl || '/default-avatar.png'}
                    alt={user.role === 'jobseeker' ? 'Profile Photo' : 'Company Logo'}
                  />
                  <AvatarFallback>{profile?.name?.charAt(0) || profile?.companyName?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <label
                  htmlFor="photo-upload"
                  className="flex items-center justify-center h-8 w-8 bg-blue-600 text-white rounded-full cursor-pointer hover:bg-blue-700 transition-all duration-300 shadow-sm"
                >
                  <Camera className="h-4 w-4" />
                  <input
                    id="photo-upload"
                    type="file"
                    accept="image/png,image/jpeg"
                    className="hidden"
                    onChange={handlePhotoUpload}
                    disabled={isLoading}
                  />
                </label>
              </div>
              <div>
                <CardTitle className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                  {profile?.name || profile?.companyName || 'Your Profile'}
                  {profile?.isVerified && (
                    <CheckCircle className="h-6 w-6 text-green-500" title="Verified Account" />
                  )}
                </CardTitle>
                {user.role === 'jobseeker' && (
                  <p className="text-sm text-gray-500">{profile?.bio || 'Add a bio to showcase your professional summary'}</p>
                )}
                {user.role === 'employer' && (
                  <p className="text-sm text-gray-500">{profile?.industry || 'Add your industry'}</p>
                )}
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Profile Completion</span>
                <span className="text-sm font-semibold text-blue-600">{profileCompletion}%</span>
              </div>
              <Progress value={profileCompletion} className="mt-2 h-2 rounded-full bg-gray-200" />
              {profileCompletion < 100 && (
                <p className="text-xs text-gray-500 mt-2">
                  Complete your profile to increase visibility to {user.role === 'jobseeker' ? 'employers' : 'candidates'}!
                </p>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-gray-100 rounded-lg p-1 mb-6">
                <TabsTrigger
                  value="personal"
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg text-gray-700 data-[state=active]:text-blue-600"
                >
                  Personal
                </TabsTrigger>
                <TabsTrigger
                  value="professional"
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg text-gray-700 data-[state=active]:text-blue-600"
                >
                  Professional
                </TabsTrigger>
                <TabsTrigger
                  value="verification"
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg text-gray-700 data-[state=active]:text-blue-600"
                >
                  Verification
                </TabsTrigger>
                {user.role === 'jobseeker' && (
                  <TabsTrigger
                    value="resume"
                    className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg text-gray-700 data-[state=active]:text-blue-600"
                  >
                    Resume Builder
                  </TabsTrigger>
                )}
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
              <TabsContent value="verification">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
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
                    <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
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
                    <div className="bg-green-50 p-4 rounded-lg flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <span className="text-sm text-green-700">Your account is verified!</span>
                    </div>
                  )}
                </div>
              </TabsContent>
              {user.role === 'jobseeker' && (
                <TabsContent value="resume">
                  <div className="space-y-6">
                    <Link to="/services/resume-maker" className="block">
                      <Button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-all duration-300">
                        Go to Resume Builder
                      </Button>
                    </Link>
                    {profile?.resumeUrl && (
                      <div className="flex items-center gap-4">
                        <Button
                          onClick={generatePDF}
                          disabled={isLoading}
                          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-all duration-300"
                        >
                          {isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : (
                            <>
                              <Download className="h-5 w-5 mr-2" />
                              Download Resume as PDF
                            </>
                          )}
                        </Button>
                        <a
                          href={profile.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline flex items-center gap-2"
                        >
                          View Saved Resume
                        </a>
                      </div>
                    )}
                  </div>
                </TabsContent>
              )}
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
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Profile Preview</DialogTitle>
          </DialogHeader>
          <div className="p-4 bg-white border rounded-md">
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={profile?.profilePhotoUrl || profile?.companyLogoUrl || '/default-avatar.png'} />
                <AvatarFallback>{profile?.name?.charAt(0) || profile?.companyName?.charAt(0) || 'U'}</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold">{profile?.name || profile?.companyName || 'N/A'}</h1>
                {profile?.isVerified && (
                  <p className="text-sm text-green-600 flex items-center gap-1">
                    <CheckCircle className="h-4 w-4" /> Verified
                  </p>
                )}
              </div>
            </div>
            {user.role === 'jobseeker' ? (
              <>
                <p className="text-sm text-gray-600">
                  {profile?.contactInfo?.phone || ''} | {profile?.contactInfo?.address || ''} | 
                  {profile?.contactInfo?.website || ''} | {profile?.email || ''} | 
                  {profile?.socialLinks?.linkedin && (
                    <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600">LinkedIn</a>
                  )} | 
                  {profile?.socialLinks?.github && (
                    <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-blue-600">GitHub</a>
                  )} | 
                  {profile?.socialLinks?.twitter && (
                    <a href={profile.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-600">Twitter</a>
                  )}
                </p>
                {profile?.bio && (
                  <>
                    <h2 className="text-lg font-semibold mt-4">Professional Summary</h2>
                    <p>{profile.bio}</p>
                  </>
                )}
                {profile?.skills?.length > 0 && (
                  <>
                    <h2 className="text-lg font-semibold mt-4">Skills</h2>
                    <ul className="list-disc pl-5">
                      {profile.skills.map((skill, index) => (
                        <li key={index}>{skill.name} ({skill.proficiency})</li>
                      ))}
                    </ul>
                  </>
                )}
                {profile?.education?.length > 0 && (
                  <>
                    <h2 className="text-lg font-semibold mt-4">Education</h2>
                    {profile.education.map((edu, index) => (
                      <div key={index} className="mb-2">
                        <p className="font-medium">{edu.degree}</p>
                        <p>{edu.institution}</p>
                        <p className="text-sm text-gray-600">
                          {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                        </p>
                        <p>{edu.description}</p>
                      </div>
                    ))}
                  </>
                )}
                {profile?.experience?.length > 0 && (
                  <>
                    <h2 className="text-lg font-semibold mt-4">Experience</h2>
                    {profile.experience.map((exp, index) => (
                      <div key={index} className="mb-2">
                        <p className="font-medium">{exp.title}</p>
                        <p>{exp.company}, {exp.location}</p>
                        <p className="text-sm text-gray-600">
                          {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                        </p>
                        <p>{exp.description}</p>
                      </div>
                    ))}
                  </>
                )}
                {profile?.projects?.length > 0 && (
                  <>
                    <h2 className="text-lg font-semibold mt-4">Projects</h2>
                    {profile.projects.map((proj, index) => (
                      <div key={index} className="mb-2">
                        <p className="font-medium">
                          {proj.title} {proj.link && <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-blue-600">[Link]</a>}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formatDate(proj.startDate)} - {formatDate(proj.endDate)}
                        </p>
                        <p>{proj.description}</p>
                      </div>
                    ))}
                  </>
                )}
                {profile?.certifications?.length > 0 && (
                  <>
                    <h2 className="text-lg font-semibold mt-4">Certifications</h2>
                    {profile.certifications.map((cert, index) => (
                      <div key={index} className="mb-2">
                        <p className="font-medium">
                          {cert.name} {cert.credentialUrl && <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600">[Verify]</a>}
                        </p>
                        <p>{cert.issuer}</p>
                        <p className="text-sm text-gray-600">{formatDate(cert.issueDate)}</p>
                        {cert.credentialId && <p>Credential ID: {cert.credentialId}</p>}
                      </div>
                    ))}
                  </>
                )}
              </>
            ) : (
              <>
                <p className="text-sm text-gray-600">
                  {profile?.industry || ''} | {profile?.size || ''} | 
                  {profile?.website && (
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-blue-600">Website</a>
                  )} | 
                  {profile?.socialLinks?.linkedin && (
                    <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600">LinkedIn</a>
                  )} | 
                  {profile?.socialLinks?.twitter && (
                    <a href={profile.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-600">Twitter</a>
                  )}
                </p>
                {profile?.description && (
                  <>
                    <h2 className="text-lg font-semibold mt-4">About Us</h2>
                    <p>{profile.description}</p>
                  </>
                )}
                {profile?.tags?.length > 0 && (
                  <>
                    <h2 className="text-lg font-semibold mt-4">Tags</h2>
                    <div className="flex flex-wrap gap-2">
                      {profile.tags.map((tag, index) => (
                        <span key={index} className="bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded">{tag}</span>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Profile;