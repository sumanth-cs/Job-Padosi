import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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

const client = new Client()
  .setEndpoint(config.appwriteEndpoint)
  .setProject(config.appwriteProjectId);
const storage = new Storage(client);

const Profile = () => {
  const { user, loading: authLoading, token } = useAuth();
  const { profile, loading: profileLoading, error, fetchProfile } = useProfile();
  const [activeTab, setActiveTab] = useState('personal');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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
      y += 10;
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

      // Bio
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
          doc.text(`${exp.title}`, 25, y);
          y += 5;
          doc.text(`${exp.company}, ${exp.location || 'N/A'}`, 25, y);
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

      // Projects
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

      // Certifications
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

      // Save PDF as blob
      const pdfBlob = doc.output('blob');
      const file = new File([pdfBlob], `${user.id}_resume.pdf`, { type: 'application/pdf' });
      const fileResponse = await storage.createFile('resumes', 'unique()', file);
      const resumeUrl = `${config.appwriteEndpoint}/storage/buckets/resumes/files/${fileResponse.$id}/view?project=${config.appwriteProjectId}`;
      await updateProfile({ resumeUrl }, token);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${data.name || 'resume'}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Resume generated and uploaded', {
        description: 'Your resume has been downloaded and saved.',
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to generate resume', {
        description: error.message || 'Please try again.',
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date) => (date ? new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Present');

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

  if (error) {
    return (
      <div className="container py-12 text-center">
        <h2 className="text-2xl font-bold text-red-600">Error loading profile</h2>
        <p className="mt-2">{error}</p>
        <Button onClick={() => fetchProfile()} className="mt-4">
          Retry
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
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="personal">Personal Info</TabsTrigger>
                <TabsTrigger value="professional">Professional Info</TabsTrigger>
                {user.role === 'jobseeker' && (
                  <TabsTrigger value="resume">Resume</TabsTrigger>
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
              {user.role === 'jobseeker' && (
                <TabsContent value="resume">
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold">Resume Preview</h2>
                    <div className="p-4 bg-white border rounded-md">
                      <h1 className="text-2xl font-bold">{user.name}</h1>
                      <p className="text-sm text-gray-600">
                        {profile?.contactInfo?.phone || ''} | 
                        {profile?.contactInfo?.address || ''} | 
                        {profile?.contactInfo?.website || ''} | 
                        {user.email} | 
                        {profile?.socialLinks?.linkedin && (
                          <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary">LinkedIn</a>
                        )} | 
                        {profile?.socialLinks?.github && (
                          <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-primary">GitHub</a>
                        )} | 
                        {profile?.socialLinks?.twitter && (
                          <a href={profile.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-primary">Twitter</a>
                        )}
                      </p>
                      <hr className="my-4" />
                      <h2 className="text-lg font-semibold">Professional Summary</h2>
                      <p>{profile?.bio || 'No bio provided'}</p>
                      <h2 className="text-lg font-semibold mt-4">Skills</h2>
                      <ul className="list-disc pl-5">
                        {profile?.skills?.map((skill, index) => (
                          <li key={index}>{skill.name} ({skill.proficiency})</li>
                        ))}
                      </ul>
                      <h2 className="text-lg font-semibold mt-4">Education</h2>
                      {profile?.education?.map((edu, index) => (
                        <div key={index} className="mb-2">
                          <p className="font-medium">{edu.degree}</p>
                          <p>{edu.institution}</p>
                          <p className="text-sm text-gray-600">
                            {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                          </p>
                          <p>{edu.description}</p>
                        </div>
                      ))}
                      <h2 className="text-lg font-semibold mt-4">Experience</h2>
                      {profile?.experience?.map((exp, index) => (
                        <div key={index} className="mb-2">
                          <p className="font-medium">{exp.title}</p>
                          <p>{exp.company}, {exp.location}</p>
                          <p className="text-sm text-gray-600">
                            {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                          </p>
                          <p>{exp.description}</p>
                        </div>
                      ))}
                      <h2 className="text-lg font-semibold mt-4">Projects</h2>
                      {profile?.projects?.map((proj, index) => (
                        <div key={index} className="mb-2">
                          <p className="font-medium">
                            {proj.title} {proj.link && <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-primary">[Link]</a>}
                          </p>
                          <p className="text-sm text-gray-600">
                            {formatDate(proj.startDate)} - {formatDate(proj.endDate)}
                          </p>
                          <p>{proj.description}</p>
                        </div>
                      ))}
                      <h2 className="text-lg font-semibold mt-4">Certifications</h2>
                      {profile?.certifications?.map((cert, index) => (
                        <div key={index} className="mb-2">
                          <p className="font-medium">
                            {cert.name} {cert.credentialUrl && <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="text-primary">[Verify]</a>}
                          </p>
                          <p>{cert.issuer}</p>
                          <p className="text-sm text-gray-600">{formatDate(cert.issueDate)}</p>
                          {cert.credentialId && <p>Credential ID: {cert.credentialId}</p>}
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-4">
                      <Button variant="outline" onClick={() => setPreviewOpen(true)}>
                        Preview Resume
                      </Button>
                      <Button onClick={generatePDF} disabled={isLoading}>
                        {isLoading ? 'Generating...' : 'Download Resume PDF'}
                      </Button>
                    </div>
                  </div>
                  <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                    <DialogContent className="max-w-4xl">
                      <DialogHeader>
                        <DialogTitle>Resume Preview</DialogTitle>
                      </DialogHeader>
                      <div className="p-4 bg-white border rounded-md">
                        <h1 className="text-2xl font-bold">{user.name}</h1>
                        <p className="text-sm text-gray-600">
                          {profile?.contactInfo?.phone || ''} | 
                          {profile?.contactInfo?.address || ''} | 
                          {profile?.contactInfo?.website || ''} | 
                          {user.email} | 
                          {profile?.socialLinks?.linkedin && (
                            <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary">LinkedIn</a>
                          )} | 
                          {profile?.socialLinks?.github && (
                            <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-primary">GitHub</a>
                          )} | 
                          {profile?.socialLinks?.twitter && (
                            <a href={profile.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-primary">Twitter</a>
                          )}
                        </p>
                        <hr className="my-4" />
                        <h2 className="text-lg font-semibold">Professional Summary</h2>
                        <p>{profile?.bio || 'No bio provided'}</p>
                        <h2 className="text-lg font-semibold mt-4">Skills</h2>
                        <ul className="list-disc pl-5">
                          {profile?.skills?.map((skill, index) => (
                            <li key={index}>{skill.name} ({skill.proficiency})</li>
                          ))}
                        </ul>
                        <h2 className="text-lg font-semibold mt-4">Education</h2>
                        {profile?.education?.map((edu, index) => (
                          <div key={index} className="mb-2">
                            <p className="font-medium">{edu.degree}</p>
                            <p>{edu.institution}</p>
                            <p className="text-sm text-gray-600">
                              {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                            </p>
                            <p>{edu.description}</p>
                          </div>
                        ))}
                        <h2 className="text-lg font-semibold mt-4">Experience</h2>
                        {profile?.experience?.map((exp, index) => (
                          <div key={index} className="mb-2">
                            <p className="font-medium">{exp.title}</p>
                            <p>{exp.company}, {exp.location}</p>
                            <p className="text-sm text-gray-600">
                              {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                            </p>
                            <p>{exp.description}</p>
                          </div>
                        ))}
                        <h2 className="text-lg font-semibold mt-4">Projects</h2>
                        {profile?.projects?.map((proj, index) => (
                          <div key={index} className="mb-2">
                            <p className="font-medium">
                              {proj.title} {proj.link && <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-primary">[Link]</a>}
                            </p>
                            <p className="text-sm text-gray-600">
                              {formatDate(proj.startDate)} - {formatDate(proj.endDate)}
                            </p>
                            <p>{proj.description}</p>
                          </div>
                        ))}
                        <h2 className="text-lg font-semibold mt-4">Certifications</h2>
                        {profile?.certifications?.map((cert, index) => (
                          <div key={index} className="mb-2">
                            <p className="font-medium">
                              {cert.name} {cert.credentialUrl && <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="text-primary">[Verify]</a>}
                            </p>
                            <p>{cert.issuer}</p>
                            <p className="text-sm text-gray-600">{formatDate(cert.issueDate)}</p>
                            {cert.credentialId && <p>Credential ID: {cert.credentialId}</p>}
                          </div>
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>
                </TabsContent>
              )}
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Profile;