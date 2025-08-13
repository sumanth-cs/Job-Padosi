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
import { Loader2, CheckCircle, Mail, Phone, AlertCircle, Camera, Download, Briefcase, Building, Star } from 'lucide-react';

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
        if (profile.isPremium) completion += 10; // Bonus for premium profiles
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

      // Add profile photo or company logo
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

      // Header
      doc.setFontSize(20);
      doc.text(data.name || data.companyName || 'N/A', 20, y);
      if (data.isVerified) {
        doc.setFontSize(12);
        doc.setTextColor(0, 128, 0);
        doc.text('✔ Verified', 150, y);
        doc.setTextColor(0, 0, 0);
      }
      if (data.isPremium && user.role === 'jobseeker') {
        doc.setFontSize(12);
        doc.setTextColor(255, 215, 0);
        doc.text('★ Premium', 120, y);
        doc.setTextColor(0, 0, 0);
      }
      y += 10;

      // Contact Info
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

      // Job Seeker Details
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
            doc.text(`${cert.name} - ${cert.issuer}`, 25, y);
            y += 5;
            doc.text(`Issued: ${formatDate(cert.issueDate)}`, 25, y);
            y += 5;
            if (cert.credentialUrl) {
              doc.text(`Credential: ${cert.credentialUrl}`, 25, y);
              y += 5;
            }
            y += 3;
          });
        }
      } else if (user.role === 'employer') {
        if (data.description) {
          doc.setFontSize(14);
          doc.text('Company Description', 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(doc.splitTextToSize(data.description, 170), 20, y);
          y += doc.splitTextToSize(data.description, 170).length * 5 + 5;
        }
        if (data.industry) {
          doc.setFontSize(14);
          doc.text('Industry', 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(data.industry, 25, y);
          y += 5;
        }
        if (data.size) {
          doc.setFontSize(14);
          doc.text('Company Size', 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(data.size, 25, y);
          y += 5;
        }
        if (data.website) {
          doc.setFontSize(14);
          doc.text('Website', 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(data.website, 25, y);
          y += 5;
        }
      }

      doc.save(`${user.role === 'jobseeker' ? 'resume' : 'company-profile'}-${data.name || data.companyName}.pdf`);
      toast.success('PDF generated', { description: 'Your profile has been downloaded as a PDF.' });
    } catch (error) {
      toast.error('Failed to generate PDF', { description: error.message || 'Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-lg text-gray-600 dark:text-gray-400">Profile not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto"
      >
        <Card className="shadow-lg">
          <CardHeader className="flex flex-col md:flex-row items-center md:items-start gap-4">
            <div className="relative">
              <Avatar className="w-24 h-24">
                <AvatarImage src={profile.profilePhotoUrl || profile.companyLogoUrl} alt="Profile" />
                <AvatarFallback>{profile.name?.[0] || profile.companyName?.[0] || 'U'}</AvatarFallback>
              </Avatar>
              <label
                htmlFor="photo-upload"
                className="absolute bottom-0 right-0 bg-primary text-white rounded-full p-1 cursor-pointer"
              >
                <Camera className="w-5 h-5" />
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
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center gap-2">
                <CardTitle className="text-2xl font-bold text-primary">
                  {profile.name || profile.companyName || 'N/A'}
                </CardTitle>
                {profile.isVerified && (
                  <CheckCircle className="w-5 h-5 text-green-500" title="Verified Profile" />
                )}
                {profile.isPremium && user.role === 'jobseeker' && (
                  <Star className="w-5 h-5 text-yellow-500" title="Premium Profile" />
                )}
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                {user.role === 'jobseeker' ? 'Job Seeker' : 'Employer'}
              </p>
              {user.role === 'jobseeker' && (
                <p className="text-sm text-gray-500 dark:text-gray-400">{profile.bio || 'Add a bio to stand out!'}</p>
              )}
              {user.role === 'employer' && (
                <p className="text-sm text-gray-500 dark:text-gray-400">{profile.industry || 'N/A'} | {profile.size || 'N/A'}</p>
              )}
              <div className="flex flex-wrap gap-2 mt-2">
                {profile.contactInfo?.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    <span className="text-sm">{profile.contactInfo.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm">{profile.email}</span>
                </div>
                {profile.contactInfo?.website && (
                  <a href={profile.contactInfo.website} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                    Website
                  </a>
                )}
                {profile.socialLinks?.linkedin && (
                  <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                    LinkedIn
                  </a>
                )}
                {profile.socialLinks?.github && (
                  <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                    GitHub
                  </a>
                )}
                {profile.socialLinks?.twitter && (
                  <a href={profile.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                    Twitter
                  </a>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                onClick={() => setPreviewOpen(true)}
                className="flex items-center gap-2"
                variant="outline"
              >
                <Briefcase className="w-4 h-4" />
                Preview {user.role === 'jobseeker' ? 'Resume' : 'Company Profile'}
              </Button>
              <Button
                onClick={generatePDF}
                className="flex items-center gap-2"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Download PDF
              </Button>
              {user.role === 'jobseeker' && !profile.isPremium && (
                <Button asChild className="bg-yellow-500 hover:bg-yellow-600 text-white">
                  <Link to="/payments">Promote Profile</Link>
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <Label>Profile Completion</Label>
              <Progress value={profileCompletion} className="mt-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {profileCompletion}% complete
                {profileCompletion < 100 && ' - Add more details to improve your visibility!'}
              </p>
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
                <TabsTrigger value="personal">Personal Info</TabsTrigger>
                {user.role === 'jobseeker' && (
                  <>
                    <TabsTrigger value="skills">Skills</TabsTrigger>
                    <TabsTrigger value="experience">Experience</TabsTrigger>
                    <TabsTrigger value="education">Education</TabsTrigger>
                  </>
                )}
                {user.role === 'employer' && (
                  <TabsTrigger value="company">Company Details</TabsTrigger>
                )}
              </TabsList>
              <TabsContent value="personal">
                {user.role === 'jobseeker' ? (
                  <ProfileForm profile={profile} onSuccess={fetchProfile} />
                ) : (
                  <CompanyProfileForm profile={profile} onSuccess={fetchProfile} />
                )}
              </TabsContent>
              {user.role === 'jobseeker' && (
                <>
                  <TabsContent value="skills">
                    <ProfileForm profile={profile} onSuccess={fetchProfile} section="skills" />
                  </TabsContent>
                  <TabsContent value="experience">
                    <ProfileForm profile={profile} onSuccess={fetchProfile} section="experience" />
                  </TabsContent>
                  <TabsContent value="education">
                    <ProfileForm profile={profile} onSuccess={fetchProfile} section="education" />
                  </TabsContent>
                </>
              )}
              {user.role === 'employer' && (
                <TabsContent value="company">
                  <CompanyProfileForm profile={profile} onSuccess={fetchProfile} section="company" />
                </TabsContent>
              )}
            </Tabs>
          </CardContent>
        </Card>

        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>{user.role === 'jobseeker' ? 'Resume Preview' : 'Company Profile Preview'}</DialogTitle>
            </DialogHeader>
            <div className="p-4 border rounded-lg max-h-[70vh] overflow-y-auto">
              <div className="flex items-center gap-4 mb-4">
                {profile.profilePhotoUrl || profile.companyLogoUrl ? (
                  <img
                    src={profile.profilePhotoUrl || profile.companyLogoUrl}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover"
                  />
                ) : (
                  <Avatar className="w-20 h-20">
                    <AvatarFallback>{profile.name?.[0] || profile.companyName?.[0] || 'U'}</AvatarFallback>
                  </Avatar>
                )}
                <div>
                  <h2 className="text-xl font-bold">{profile.name || profile.companyName || 'N/A'}</h2>
                  {profile.isVerified && (
                    <div className="flex items-center gap-1 text-green-500">
                      <CheckCircle className="w-4 h-4" />
                      <span>Verified</span>
                    </div>
                  )}
                  {profile.isPremium && user.role === 'jobseeker' && (
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Star className="w-4 h-4" />
                      <span>Premium</span>
                    </div>
                  )}
                </div>
              </div>
              {user.role === 'jobseeker' && (
                <>
                  {profile.bio && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold">Professional Summary</h3>
                      <p className="text-gray-600 dark:text-gray-400">{profile.bio}</p>
                    </div>
                  )}
                  {profile.skills?.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold">Skills</h3>
                      <ul className="list-disc pl-5">
                        {profile.skills.map((skill, index) => (
                          <li key={index}>{skill.name} ({skill.proficiency})</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {profile.experience?.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold">Experience</h3>
                      {profile.experience.map((exp, index) => (
                        <div key={index} className="mb-2">
                          <p className="font-medium">{exp.title} at {exp.company}</p>
                          <p className="text-sm text-gray-500">{exp.location || 'N/A'}</p>
                          <p className="text-sm text-gray-500">
                            {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                          </p>
                          <p className="text-gray-600 dark:text-gray-400">{exp.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {profile.education?.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold">Education</h3>
                      {profile.education.map((edu, index) => (
                        <div key={index} className="mb-2">
                          <p className="font-medium">{edu.degree}</p>
                          <p className="text-sm text-gray-500">{edu.institution}</p>
                          <p className="text-sm text-gray-500">
                            {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                          </p>
                          <p className="text-gray-600 dark:text-gray-400">{edu.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {profile.projects?.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold">Projects</h3>
                      {profile.projects.map((proj, index) => (
                        <div key={index} className="mb-2">
                          <p className="font-medium">
                            {proj.title}
                            {proj.link && (
                              <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline ml-2">
                                [Link]
                              </a>
                            )}
                          </p>
                          <p className="text-sm text-gray-500">
                            {formatDate(proj.startDate)} - {formatDate(proj.endDate)}
                          </p>
                          <p className="text-gray-600 dark:text-gray-400">{proj.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {profile.certifications?.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold">Certifications</h3>
                      {profile.certifications.map((cert, index) => (
                        <div key={index} className="mb-2">
                          <p className="font-medium">{cert.name} - {cert.issuer}</p>
                          <p className="text-sm text-gray-500">Issued: {formatDate(cert.issueDate)}</p>
                          {cert.credentialUrl && (
                            <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                              View Credential
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
              {user.role === 'employer' && (
                <>
                  {profile.description && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold">Company Description</h3>
                      <p className="text-gray-600 dark:text-gray-400">{profile.description}</p>
                    </div>
                  )}
                  {profile.industry && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold">Industry</h3>
                      <p className="text-gray-600 dark:text-gray-400">{profile.industry}</p>
                    </div>
                  )}
                  {profile.size && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold">Company Size</h3>
                      <p className="text-gray-600 dark:text-gray-400">{profile.size}</p>
                    </div>
                  )}
                  {profile.website && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold">Website</h3>
                      <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {profile.website}
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={otpType !== null} onOpenChange={() => setOtpType(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Verify {otpType?.charAt(0).toUpperCase() + otpType?.slice(1)}</DialogTitle>
              <DialogDescription>
                Enter the OTP sent to your {otpType} ({profile[otpType] || 'N/A'}).
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="otp">OTP</Label>
                <Input
                  id="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP"
                  className={errors.otp ? 'border-red-500' : ''}
                />
                {errors.otp && (
                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.otp}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleVerifyOtp}
                  disabled={isVerifying || !otp}
                  className="flex-1"
                >
                  {isVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify'}
                </Button>
                <Button
                  onClick={() => handleRequestOtp(otpType)}
                  disabled={isVerifying}
                  variant="outline"
                  className="flex-1"
                >
                  Resend OTP
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  );
};

export default Profile;