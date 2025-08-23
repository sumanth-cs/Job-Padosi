import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from '@/components/ui/sonner';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { AlertCircle, Info } from 'lucide-react';
import { Client, Storage } from 'appwrite';
import { useAuth } from '@/hooks/useAuth';
import { getProfile, updateProfile, generateResume } from '@/api/profiles';
import { config } from '@/lib/appwrite/config';
import jsPDF from 'jspdf';

const client = new Client()
  .setEndpoint(config.appwriteEndpoint)
  .setProject(config.appwriteProjectId);
const storage = new Storage(client);

function ResumeBuilder() {
  const { user, token, loading: authLoading } = useAuth();
  const [formData, setFormData] = useState({
    bio: '',
    contactInfo: { phone: '', address: '', website: '' },
    skills: [{ name: '', proficiency: 'Beginner' }],
    education: [{ degree: '', institution: '', startDate: '', endDate: '', description: '' }],
    experience: [{ title: '', company: '', location: '', startDate: '', endDate: '', description: '' }],
    projects: [{ title: '', description: '', link: '', startDate: '', endDate: '' }],
    certifications: [{ name: '', issuer: '', issueDate: '', credentialId: '', credentialUrl: '' }],
    socialLinks: { linkedin: '', twitter: '', github: '' },
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (user && token) {
      const fetchProfile = async () => {
        try {
          const response = await getProfile(token);
          const profile = response.user;
          setFormData({
            bio: profile.bio || '',
            contactInfo: profile.contactInfo || { phone: '', address: '', website: '' },
            skills: profile.skills.length > 0 ? profile.skills : [{ name: '', proficiency: 'Beginner' }],
            education: profile.education.length > 0 ? profile.education : [{ degree: '', institution: '', startDate: '', endDate: '', description: '' }],
            experience: profile.experience.length > 0 ? profile.experience : [{ title: '', company: '', location: '', startDate: '', endDate: '', description: '' }],
            projects: profile.projects.length > 0 ? profile.projects : [{ title: '', description: '', link: '', startDate: '', endDate: '' }],
            certifications: profile.certifications.length > 0 ? profile.certifications : [{ name: '', issuer: '', issueDate: '', credentialId: '', credentialUrl: '' }],
            socialLinks: profile.socialLinks || { linkedin: '', twitter: '', github: '' },
          });
        } catch (error) {
          toast.error('Failed to load profile data', {
            description: error.message || 'Please try again.',
            action: { label: 'Close', onClick: () => {} },
          });
        }
      };
      fetchProfile();
    }
  }, [user, token]);

  const validateForm = () => {
    const newErrors = {};
    // Bio validation (optional, only validate if provided)
    if (formData.bio && formData.bio.length > 500) {
      newErrors.bio = 'Bio cannot exceed 500 characters';
    }
    // Contact Info validation (all optional)
    if (formData.contactInfo.phone && !/^\+\d{10,15}$/.test(formData.contactInfo.phone)) {
      newErrors['contactInfo.phone'] = 'Phone number must be in the format +1234567890';
    }
    if (formData.contactInfo.address && formData.contactInfo.address.length > 200) {
      newErrors['contactInfo.address'] = 'Address cannot exceed 200 characters';
    }
    if (formData.contactInfo.website && !/^https?:\/\/.+/.test(formData.contactInfo.website)) {
      newErrors['contactInfo.website'] = 'Website must start with http:// or https://';
    }
    // Social Links validation (all optional)
    ['linkedin', 'twitter', 'github'].forEach((key) => {
      if (formData.socialLinks[key] && !/^https?:\/\/.+/.test(formData.socialLinks[key])) {
        newErrors[`socialLinks.${key}`] = `Invalid ${key.charAt(0).toUpperCase() + key.slice(1)} URL (must start with http:// or https://)`;
      }
    });
    // Skills validation
    formData.skills.forEach((skill, index) => {
      if (!skill.name.trim()) {
        newErrors[`skills[${index}].name`] = 'Skill name is required';
      }
      if (!['Beginner', 'Intermediate', 'Advanced'].includes(skill.proficiency)) {
        newErrors[`skills[${index}].proficiency`] = 'Select a valid proficiency level';
      }
    });
    // Education validation
    formData.education.forEach((edu, index) => {
      if (!edu.degree.trim()) {
        newErrors[`education[${index}].degree`] = 'Degree is required';
      }
      if (!edu.institution.trim()) {
        newErrors[`education[${index}].institution`] = 'Institution is required';
      }
      if (edu.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(edu.startDate)) {
        newErrors[`education[${index}].startDate`] = 'Start date must be in YYYY-MM-DD format';
      }
      if (edu.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(edu.endDate)) {
        newErrors[`education[${index}].endDate`] = 'End date must be in YYYY-MM-DD format';
      }
      if (edu.description && edu.description.length > 500) {
        newErrors[`education[${index}].description`] = 'Description cannot exceed 500 characters';
      }
    });
    // Experience validation
    formData.experience.forEach((exp, index) => {
      if (!exp.title.trim()) {
        newErrors[`experience[${index}].title`] = 'Job title is required';
      }
      if (!exp.company.trim()) {
        newErrors[`experience[${index}].company`] = 'Company name is required';
      }
      if (exp.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(exp.startDate)) {
        newErrors[`experience[${index}].startDate`] = 'Start date must be in YYYY-MM-DD format';
      }
      if (exp.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(exp.endDate)) {
        newErrors[`experience[${index}].endDate`] = 'End date must be in YYYY-MM-DD format';
      }
      if (exp.description && exp.description.length > 1000) {
        newErrors[`experience[${index}].description`] = 'Description cannot exceed 1000 characters';
      }
    });
    // Projects validation
    formData.projects.forEach((proj, index) => {
      if (!proj.title.trim()) {
        newErrors[`projects[${index}].title`] = 'Project title is required';
      }
      if (proj.link && !/^https?:\/\/.+/.test(proj.link)) {
        newErrors[`projects[${index}].link`] = 'Project URL must start with http:// or https://';
      }
      if (proj.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(proj.startDate)) {
        newErrors[`projects[${index}].startDate`] = 'Start date must be in YYYY-MM-DD format';
      }
      if (proj.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(proj.endDate)) {
        newErrors[`projects[${index}].endDate`] = 'End date must be in YYYY-MM-DD format';
      }
      if (proj.description && proj.description.length > 1000) {
        newErrors[`projects[${index}].description`] = 'Description cannot exceed 1000 characters';
      }
    });
    // Certifications validation
    formData.certifications.forEach((cert, index) => {
      if (!cert.name.trim()) {
        newErrors[`certifications[${index}].name`] = 'Certification name is required';
      }
      if (!cert.issuer.trim()) {
        newErrors[`certifications[${index}].issuer`] = 'Issuer is required';
      }
      if (cert.issueDate && !/^\d{4}-\d{2}-\d{2}$/.test(cert.issueDate)) {
        newErrors[`certifications[${index}].issueDate`] = 'Issue date must be in YYYY-MM-DD format';
      }
      if (cert.credentialUrl && !/^https?:\/\/.+/.test(cert.credentialUrl)) {
        newErrors[`certifications[${index}].credentialUrl`] = 'Credential URL must start with http:// or https://';
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e, section, index, field) => {
    const newErrors = { ...errors };
    if (section) {
      const updatedSection = [...formData[section]];
      updatedSection[index][field] = e.target.value;
      setFormData({ ...formData, [section]: updatedSection });
      delete newErrors[`${section}[${index}].${field}`];
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
      delete newErrors[e.target.name];
    }
    setErrors(newErrors);
  };

  const handleContactChange = (e) => {
    const newErrors = { ...errors };
    setFormData({
      ...formData,
      contactInfo: { ...formData.contactInfo, [e.target.name]: e.target.value },
    });
    delete newErrors[`contactInfo.${e.target.name}`];
    setErrors(newErrors);
  };

  const handleSocialChange = (e) => {
    const newErrors = { ...errors };
    setFormData({
      ...formData,
      socialLinks: { ...formData.socialLinks, [e.target.name]: e.target.value },
    });
    delete newErrors[`socialLinks.${e.target.name}`];
    setErrors(newErrors);
  };

  const addEntry = (section) => {
    const defaults = {
      skills: { name: '', proficiency: 'Beginner' },
      education: { degree: '', institution: '', startDate: '', endDate: '', description: '' },
      experience: { title: '', company: '', location: '', startDate: '', endDate: '', description: '' },
      projects: { title: '', description: '', link: '', startDate: '', endDate: '' },
      certifications: { name: '', issuer: '', issueDate: '', credentialId: '', credentialUrl: '' },
    };
    setFormData({
      ...formData,
      [section]: [...formData[section], defaults[section]],
    });
  };

  const removeEntry = (section, index) => {
    const newErrors = { ...errors };
    Object.keys(newErrors).forEach((key) => {
      if (key.startsWith(`${section}[${index}]`)) {
        delete newErrors[key];
      }
    });
    setFormData({
      ...formData,
      [section]: formData[section].filter((_, i) => i !== index),
    });
    setErrors(newErrors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      const errorMessages = Object.entries(errors).map(([key, msg]) => {
        const [section, index, field] = key.match(/(\w+)(?:\[(\d+)\])?(?:\.(\w+))?/)?.slice(1) || [];
        const fieldName = field ? field.charAt(0).toUpperCase() + field.slice(1) : key;
        const sectionName = section ? section.charAt(0).toUpperCase() + section.slice(1) : '';
        return index ? `${sectionName} ${parseInt(index) + 1} - ${fieldName}: ${msg}` : `${fieldName}: ${msg}`;
      });
      toast.error('Please fix the following errors:', {
        description: (
          <ul className="list-disc pl-5">
            {errorMessages.map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        ),
        action: { label: 'Close', onClick: () => {} },
        duration: 10000,
      });
      return;
    }
    setIsLoading(true);
    try {
      const data = {
        ...formData,
        skills: formData.skills.filter((s) => s.name.trim()),
        education: formData.education.filter((e) => e.degree.trim() && e.institution.trim()),
        experience: formData.experience.filter((e) => e.title.trim() && e.company.trim()),
        projects: formData.projects.filter((p) => p.title.trim()),
        certifications: formData.certifications.filter((c) => c.name.trim() && c.issuer.trim()),
      };
      await updateProfile(data, token);
      // toast.success('Resume data saved successfully', {
      //   description: 'Your resume data has been updated.',
      //   action: { label: 'Close', onClick: () => {} },
      // });
      setErrors({});
    } catch (error) {
      if (error.response?.data?.errors) {
        const newErrors = {};
        const errorMessages = error.response.data.errors.map((err) => {
          newErrors[err.path] = err.msg;
          const [section, index, field] = err.path.match(/(\w+)(?:\[(\d+)\])?(?:\.(\w+))?/)?.slice(1) || [];
          const fieldName = field ? field.charAt(0).toUpperCase() + field.slice(1) : err.path;
          const sectionName = section ? section.charAt(0).toUpperCase() + section.slice(1) : '';
          return index ? `${sectionName} ${parseInt(index) + 1} - ${fieldName}: ${err.msg}` : `${fieldName}: ${err.msg}`;
        });
        setErrors(newErrors);
        toast.error('Failed to save resume data', {
          description: (
            <ul className="list-disc pl-5">
              {errorMessages.map((msg, idx) => (
                <li key={idx}>{msg}</li>
              ))}
            </ul>
          ),
          action: { label: 'Close', onClick: () => {} },
          duration: 10000,
        });
      } else {
        // toast.error('Failed to save resume data', {
        //   description: error.message || 'Please try again.',
        //   action: { label: 'Close', onClick: () => {} },
        // });
        console.error('Save resume error:', error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const generatePDF = async () => {
    try {
      setIsLoading(true);
      const response = await generateResume(token);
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

      // Verify bucket ID
      if (!config.appwriteResumeBucketId) {
        throw new Error('Appwrite resume bucket ID is not configured. Please check config.js.');
      }

      // Upload to Appwrite
      try {
        const fileResponse = await storage.createFile(config.appwriteResumeBucketId, 'unique()', file);
        const resumeUrl = `${config.appwriteEndpoint}/storage/buckets/${config.appwriteResumeBucketId}/files/${fileResponse.$id}/view?project=${config.appwriteProjectId}`;
        await updateProfile({ resumeUrl }, token);

        // Trigger download
        const url = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${data.name || 'resume'}.pdf`;
        link.click();
        URL.revokeObjectURL(url);

        // toast.success('Resume generated and uploaded', {
        //   description: 'Your resume has been downloaded and saved to Appwrite storage.',
        //   action: { label: 'Close', onClick: () => {} },
        // });
      } catch (uploadError) {
        if (uploadError.code === 404) {
          throw new Error('Resume bucket not found. Please verify the bucket ID in Appwrite console and config.js.');
        } else if (uploadError.code === 401 || uploadError.code === 403) {
          throw new Error('Permission denied. Ensure the user has create permissions for the resume bucket.');
        } else {
          throw new Error(`Failed to upload resume to Appwrite: ${uploadError.message}`);
        }
      }
    } catch (error) {
      // toast.error('Failed to generate resume', {
      //   description: error.message || 'Please check your Appwrite configuration and try again.',
      //   action: { label: 'Close', onClick: () => {} },
      // });
      console.error('Generate PDF error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date) => (date ? new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Present');

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user || user.role !== 'jobseeker') {
    return <div className="min-h-screen flex items-center justify-center">Unauthorized</div>;
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-5xl mx-auto"
        >
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-primary">Resume Builder</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Instructions Section */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Info className="w-5 h-5 text-blue-500" />
                  How to Fill Out Your Resume
                </h3>
                <ul className="list-disc pl-5 mt-2 text-sm text-gray-700">
                  <li><strong>Bio:</strong> Write a concise summary of your professional background (max 500 characters). Example: "Software engineer with 5 years of experience in web development."</li>
                  <li><strong>Contact Info:</strong> Provide a valid phone number (e.g., +1234567890), address, and website (optional, must start with http:// or https://).</li>
                  <li><strong>Social Links:</strong> Optional. Enter full URLs (e.g., https://linkedin.com/in/username). Leave blank if not applicable.</li>
                  <li><strong>Skills:</strong> Add at least one skill with a proficiency level. Example: "React" with "Intermediate".</li>
                  <li><strong>Education:</strong> Include degree and institution. Dates are optional but must be in YYYY-MM-DD format.</li>
                  <li><strong>Experience:</strong> Provide job title and company. Dates are optional but must be in YYYY-MM-DD format. Describe responsibilities (max 1000 characters).</li>
                  <li><strong>Projects:</strong> Add project title and description. Links and dates are optional.</li>
                  <li><strong>Certifications:</strong> Include certification name and issuer. Issue date and credential URL are optional.</li>
                  <li><strong>Save & Preview:</strong> Save your data to update your profile, preview to check the layout, or download as a PDF.</li>
                </ul>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Bio */}
                <div>
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Summarize your professional background (max 500 characters)"
                    rows={4}
                    maxLength={500}
                    className={errors.bio ? 'border-red-500' : ''}
                  />
                  {errors.bio && (
                    <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.bio}
                    </p>
                  )}
                </div>
                {/* Contact Info */}
                <div>
                  <Label>Contact Information</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Enter in format +1234567890 </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="phone"
                        name="phone"
                        value={formData.contactInfo.phone}
                        onChange={handleContactChange}
                        placeholder="+1234567890 "
                        className={errors['contactInfo.phone'] ? 'border-red-500' : ''}
                      />
                      {errors['contactInfo.phone'] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors['contactInfo.phone']}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        name="address"
                        value={formData.contactInfo.address}
                        onChange={handleContactChange}
                        placeholder="City, State, Country "
                        className={errors['contactInfo.address'] ? 'border-red-500' : ''}
                      />
                      {errors['contactInfo.address'] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors['contactInfo.address']}
                        </p>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Label htmlFor="website">Website</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Enter full URL, e.g., https://yourwebsite.com </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="website"
                        name="website"
                        value={formData.contactInfo.website}
                        onChange={handleContactChange}
                        placeholder="https://yourwebsite.com "
                        className={errors['contactInfo.website'] ? 'border-red-500' : ''}
                      />
                      {errors['contactInfo.website'] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors['contactInfo.website']}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {/* Social Links */}
                <div>
                  <Label>Social Links </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Label htmlFor="linkedin">LinkedIn</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Enter full URL, e.g., https://linkedin.com/in/username </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="linkedin"
                        name="linkedin"
                        value={formData.socialLinks.linkedin}
                        onChange={handleSocialChange}
                        placeholder="https://linkedin.com/in/username "
                        className={errors['socialLinks.linkedin'] ? 'border-red-500' : ''}
                      />
                      {errors['socialLinks.linkedin'] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors['socialLinks.linkedin']}
                        </p>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Label htmlFor="twitter">Twitter</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Enter full URL, e.g., https://twitter.com/username </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="twitter"
                        name="twitter"
                        value={formData.socialLinks.twitter}
                        onChange={handleSocialChange}
                        placeholder="https://twitter.com/username "
                        className={errors['socialLinks.twitter'] ? 'border-red-500' : ''}
                      />
                      {errors['socialLinks.twitter'] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors['socialLinks.twitter']}
                        </p>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Label htmlFor="github">GitHub</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Enter full URL, e.g., https://github.com/username </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="github"
                        name="github"
                        value={formData.socialLinks.github}
                        onChange={handleSocialChange}
                        placeholder="https://github.com/username "
                        className={errors['socialLinks.github'] ? 'border-red-500' : ''}
                      />
                      {errors['socialLinks.github'] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors['socialLinks.github']}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {/* Skills */}
                <div>
                  <Label>Skills</Label>
                  {formData.skills.map((skill, index) => (
                    <div key={index} className="flex flex-col sm:flex-row gap-4 mb-4 items-start sm:items-center">
                      <div className="w-full sm:w-2/3">
                        <Input
                          placeholder="Enter skill (e.g., React, Python)"
                          value={skill.name}
                          onChange={(e) => handleChange(e, 'skills', index, 'name')}
                          className={errors[`skills[${index}].name`] ? 'border-red-500' : ''}
                        />
                        {errors[`skills[${index}].name`] && (
                          <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            {errors[`skills[${index}].name`]}
                          </p>
                        )}
                      </div>
                      <div className="w-full sm:w-1/3">
                        <Select
                          value={skill.proficiency}
                          onValueChange={(value) => handleChange({ target: { value } }, 'skills', index, 'proficiency')}
                        >
                          <SelectTrigger className={errors[`skills[${index}].proficiency`] ? 'border-red-500' : ''}>
                            <SelectValue placeholder="Select proficiency" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Beginner">Beginner</SelectItem>
                            <SelectItem value="Intermediate">Intermediate</SelectItem>
                            <SelectItem value="Advanced">Advanced</SelectItem>
                          </SelectContent>
                        </Select>
                        {errors[`skills[${index}].proficiency`] && (
                          <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            {errors[`skills[${index}].proficiency`]}
                          </p>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeEntry('skills', index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={() => addEntry('skills')} className="w-full sm:w-auto">
                    Add Skill
                  </Button>
                </div>
                {/* Education */}
                <div>
                  <Label>Education</Label>
                  {formData.education.map((edu, index) => (
                    <div key={index} className="border p-4 rounded-md mb-4 space-y-2">
                      <Input
                        placeholder="Degree (e.g., B.S. Computer Science)"
                        value={edu.degree}
                        onChange={(e) => handleChange(e, 'education', index, 'degree')}
                        className={errors[`education[${index}].degree`] ? 'border-red-500' : ''}
                      />
                      {errors[`education[${index}].degree`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`education[${index}].degree`]}
                        </p>
                      )}
                      <Input
                        placeholder="Institution (e.g., Stanford University)"
                        value={edu.institution}
                        onChange={(e) => handleChange(e, 'education', index, 'institution')}
                        className={errors[`education[${index}].institution`] ? 'border-red-500' : ''}
                      />
                      {errors[`education[${index}].institution`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`education[${index}].institution`]}
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`education-startDate-${index}`}>Start Date</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Use YYYY-MM-DD format, e.g., 2020-09-01 </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id={`education-startDate-${index}`}
                        type="date"
                        value={edu.startDate ? edu.startDate.split('T')[0] : ''}
                        onChange={(e) => handleChange(e, 'education', index, 'startDate')}
                        className={errors[`education[${index}].startDate`] ? 'border-red-500' : ''}
                        placeholder="YYYY-MM-DD "
                      />
                      {errors[`education[${index}].startDate`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`education[${index}].startDate`]}
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`education-endDate-${index}`}>End Date</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Use YYYY-MM-DD format or leave blank for ongoing </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id={`education-endDate-${index}`}
                        type="date"
                        value={edu.endDate ? edu.endDate.split('T')[0] : ''}
                        onChange={(e) => handleChange(e, 'education', index, 'endDate')}
                        className={errors[`education[${index}].endDate`] ? 'border-red-500' : ''}
                        placeholder="YYYY-MM-DD "
                      />
                      {errors[`education[${index}].endDate`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`education[${index}].endDate`]}
                        </p>
                      )}
                      <Textarea
                        placeholder="Describe relevant coursework or achievements (optional, max 500 characters)"
                        value={edu.description}
                        onChange={(e) => handleChange(e, 'education', index, 'description')}
                        rows={3}
                        className={errors[`education[${index}].description`] ? 'border-red-500' : ''}
                      />
                      {errors[`education[${index}].description`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`education[${index}].description`]}
                        </p>
                      )}
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeEntry('education', index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={() => addEntry('education')} className="w-full sm:w-auto">
                    Add Education
                  </Button>
                </div>
                {/* Experience */}
                <div>
                  <Label>Experience</Label>
                  {formData.experience.map((exp, index) => (
                    <div key={index} className="border p-4 rounded-md mb-4 space-y-2">
                      <Input
                        placeholder="Job Title (e.g., Software Engineer)"
                        value={exp.title}
                        onChange={(e) => handleChange(e, 'experience', index, 'title')}
                        className={errors[`experience[${index}].title`] ? 'border-red-500' : ''}
                      />
                      {errors[`experience[${index}].title`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`experience[${index}].title`]}
                        </p>
                      )}
                      <Input
                        placeholder="Company (e.g., Google)"
                        value={exp.company}
                        onChange={(e) => handleChange(e, 'experience', index, 'company')}
                        className={errors[`experience[${index}].company`] ? 'border-red-500' : ''}
                      />
                      {errors[`experience[${index}].company`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`experience[${index}].company`]}
                        </p>
                      )}
                      <Input
                        placeholder="Location (e.g., San Francisco, CA) "
                        value={exp.location}
                        onChange={(e) => handleChange(e, 'experience', index, 'location')}
                        className={errors[`experience[${index}].location`] ? 'border-red-500' : ''}
                      />
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`experience-startDate-${index}`}>Start Date</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Use YYYY-MM-DD format, e.g., 2020-09-01 </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id={`experience-startDate-${index}`}
                        type="date"
                        value={exp.startDate ? exp.startDate.split('T')[0] : ''}
                        onChange={(e) => handleChange(e, 'experience', index, 'startDate')}
                        className={errors[`experience[${index}].startDate`] ? 'border-red-500' : ''}
                        placeholder="YYYY-MM-DD "
                      />
                      {errors[`experience[${index}].startDate`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`experience[${index}].startDate`]}
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`experience-endDate-${index}`}>End Date</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Use YYYY-MM-DD format or leave blank for ongoing </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id={`experience-endDate-${index}`}
                        type="date"
                        value={exp.endDate ? exp.endDate.split('T')[0] : ''}
                        onChange={(e) => handleChange(e, 'experience', index, 'endDate')}
                        className={errors[`experience[${index}].endDate`] ? 'border-red-500' : ''}
                        placeholder="YYYY-MM-DD "
                      />
                      {errors[`experience[${index}].endDate`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`experience[${index}].endDate`]}
                        </p>
                      )}
                      <Textarea
                        placeholder="Describe responsibilities and achievements (optional, max 1000 characters)"
                        value={exp.description}
                        onChange={(e) => handleChange(e, 'experience', index, 'description')}
                        rows={4}
                        className={errors[`experience[${index}].description`] ? 'border-red-500' : ''}
                      />
                      {errors[`experience[${index}].description`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`experience[${index}].description`]}
                        </p>
                      )}
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeEntry('experience', index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={() => addEntry('experience')} className="w-full sm:w-auto">
                    Add Experience
                  </Button>
                </div>
                {/* Projects */}
                <div>
                  <Label>Projects</Label>
                  {formData.projects.map((proj, index) => (
                    <div key={index} className="border p-4 rounded-md mb-4 space-y-2">
                      <Input
                        placeholder="Project Title (e.g., Portfolio Website)"
                        value={proj.title}
                        onChange={(e) => handleChange(e, 'projects', index, 'title')}
                        className={errors[`projects[${index}].title`] ? 'border-red-500' : ''}
                      />
                      {errors[`projects[${index}].title`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`projects[${index}].title`]}
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`project-link-${index}`}>Project Link</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Enter full URL, e.g., https://github.com/username/project </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id={`project-link-${index}`}
                        placeholder="https://github.com/username/project "
                        value={proj.link}
                        onChange={(e) => handleChange(e, 'projects', index, 'link')}
                        className={errors[`projects[${index}].link`] ? 'border-red-500' : ''}
                      />
                      {errors[`projects[${index}].link`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`projects[${index}].link`]}
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`project-startDate-${index}`}>Start Date</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Use YYYY-MM-DD format, e.g., 2020-09-01 </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id={`project-startDate-${index}`}
                        type="date"
                        value={proj.startDate ? proj.startDate.split('T')[0] : ''}
                        onChange={(e) => handleChange(e, 'projects', index, 'startDate')}
                        className={errors[`projects[${index}].startDate`] ? 'border-red-500' : ''}
                        placeholder="YYYY-MM-DD "
                      />
                      {errors[`projects[${index}].startDate`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`projects[${index}].startDate`]}
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`project-endDate-${index}`}>End Date</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Use YYYY-MM-DD format or leave blank for ongoing </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id={`project-endDate-${index}`}
                        type="date"
                        value={proj.endDate ? proj.endDate.split('T')[0] : ''}
                        onChange={(e) => handleChange(e, 'projects', index, 'endDate')}
                        className={errors[`projects[${index}].endDate`] ? 'border-red-500' : ''}
                        placeholder="YYYY-MM-DD "
                      />
                      {errors[`projects[${index}].endDate`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`projects[${index}].endDate`]}
                        </p>
                      )}
                      <Textarea
                        placeholder="Describe technologies used and project impact (optional, max 1000 characters)"
                        value={proj.description}
                        onChange={(e) => handleChange(e, 'projects', index, 'description')}
                        rows={4}
                        className={errors[`projects[${index}].description`] ? 'border-red-500' : ''}
                      />
                      {errors[`projects[${index}].description`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`projects[${index}].description`]}
                        </p>
                      )}
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeEntry('projects', index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={() => addEntry('projects')} className="w-full sm:w-auto">
                    Add Project
                  </Button>
                </div>
                {/* Certifications */}
                <div>
                  <Label>Certifications</Label>
                  {formData.certifications.map((cert, index) => (
                    <div key={index} className="border p-4 rounded-md mb-4 space-y-2">
                      <Input
                        placeholder="Certification Name (e.g., AWS Certified Developer)"
                        value={cert.name}
                        onChange={(e) => handleChange(e, 'certifications', index, 'name')}
                        className={errors[`certifications[${index}].name`] ? 'border-red-500' : ''}
                      />
                      {errors[`certifications[${index}].name`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`certifications[${index}].name`]}
                        </p>
                      )}
                      <Input
                        placeholder="Issuer (e.g., Amazon Web Services)"
                        value={cert.issuer}
                        onChange={(e) => handleChange(e, 'certifications', index, 'issuer')}
                        className={errors[`certifications[${index}].issuer`] ? 'border-red-500' : ''}
                      />
                      {errors[`certifications[${index}].issuer`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`certifications[${index}].issuer`]}
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`certification-issueDate-${index}`}>Issue Date</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Use YYYY-MM-DD format, e.g., 2020-09-01 </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id={`certification-issueDate-${index}`}
                        type="date"
                        value={cert.issueDate ? cert.issueDate.split('T')[0] : ''}
                        onChange={(e) => handleChange(e, 'certifications', index, 'issueDate')}
                        className={errors[`certifications[${index}].issueDate`] ? 'border-red-500' : ''}
                        placeholder="YYYY-MM-DD "
                      />
                      {errors[`certifications[${index}].issueDate`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`certifications[${index}].issueDate`]}
                        </p>
                      )}
                      <Input
                        placeholder="Credential ID "
                        value={cert.credentialId}
                        onChange={(e) => handleChange(e, 'certifications', index, 'credentialId')}
                        className={errors[`certifications[${index}].credentialId`] ? 'border-red-500' : ''}
                      />
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`certification-credentialUrl-${index}`}>Credential URL</Label>
                        <Tooltip>
                          <TooltipTrigger><Info className="w-4 h-4 text-gray-500" /></TooltipTrigger>
                          <TooltipContent>Enter full URL, e.g., https://credly.com/credential-id </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id={`certification-credentialUrl-${index}`}
                        placeholder="https://credly.com/credential-id "
                        value={cert.credentialUrl}
                        onChange={(e) => handleChange(e, 'certifications', index, 'credentialUrl')}
                        className={errors[`certifications[${index}].credentialUrl`] ? 'border-red-500' : ''}
                      />
                      {errors[`certifications[${index}].credentialUrl`] && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors[`certifications[${index}].credentialUrl`]}
                        </p>
                      )}
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeEntry('certifications', index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={() => addEntry('certifications')} className="w-full sm:w-auto">
                    Add Certification
                  </Button>
                </div>
                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                    {isLoading ? 'Saving...' : 'Save Resume Data'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setPreviewOpen(true)} className="w-full sm:w-auto">
                    Preview Resume
                  </Button>
                  <Button type="button" variant="outline" onClick={generatePDF} disabled={isLoading} className="w-full sm:w-auto">
                    {isLoading ? 'Generating...' : 'Download Resume PDF'}
                  </Button>
                </div>
              </form>
              {/* Resume Preview Dialog */}
              <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Resume Preview</DialogTitle>
                  </DialogHeader>
                  <div className="p-4 bg-white border rounded-md">
                    <h1 className="text-2xl font-bold">{user.name}</h1>
                    <p className="text-sm text-gray-600">
                      {[
                        formData.contactInfo.phone && { key: 'phone', content: <span>{formData.contactInfo.phone}</span> },
                        formData.contactInfo.address && { key: 'address', content: <span>{formData.contactInfo.address}</span> },
                        formData.contactInfo.website && { key: 'website', content: <span>{formData.contactInfo.website}</span> },
                        user.email && { key: 'email', content: <span>{user.email}</span> },
                        formData.socialLinks.linkedin && {
                          key: 'linkedin',
                          content: (
                            <a href={formData.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary">
                              LinkedIn
                            </a>
                          ),
                        },
                        formData.socialLinks.github && {
                          key: 'github',
                          content: (
                            <a href={formData.socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-primary">
                              GitHub
                            </a>
                          ),
                        },
                        formData.socialLinks.twitter && {
                          key: 'twitter',
                          content: (
                            <a href={formData.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-primary">
                              Twitter
                            </a>
                          ),
                        },
                      ]
                        .filter(Boolean)
                        .reduce((prev, curr, index) => [
                          ...prev,
                          index > 0 && { key: `separator-${index}`, content: <span> | </span> },
                          curr,
                        ], [])
                        .flat()
                        .map((item) => <React.Fragment key={item.key}>{item.content}</React.Fragment>)}
                    </p>
                    <p className="mt-2">{formData.bio}</p>
                    <hr className="my-4" />
                    <h2 className="text-lg font-semibold">Skills</h2>
                    <ul className="list-disc pl-5">
                      {formData.skills.map((skill, index) => (
                        <li key={index}>{skill.name} ({skill.proficiency})</li>
                      ))}
                    </ul>
                    <h2 className="text-lg font-semibold mt-4">Education</h2>
                    {formData.education.map((edu, index) => (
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
                    {formData.experience.map((exp, index) => (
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
                    {formData.projects.map((proj, index) => (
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
                    {formData.certifications.map((cert, index) => (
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
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </TooltipProvider>
  );
}

export default ResumeBuilder;