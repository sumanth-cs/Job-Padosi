import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from '../ui/sonner';
import { useAuth } from '../../hooks/useAuth';
import { updateProfile, getProfile, generateResume } from '../../api/profiles';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { jsPDF } from 'jspdf';
import { Client, Storage } from 'appwrite';
import { config } from '../../config/env';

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

  const handleChange = (e, section, index, field) => {
    if (section) {
      const updatedSection = [...formData[section]];
      updatedSection[index][field] = e.target.value;
      setFormData({ ...formData, [section]: updatedSection });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleContactChange = (e) => {
    setFormData({
      ...formData,
      contactInfo: { ...formData.contactInfo, [e.target.name]: e.target.value },
    });
  };

  const handleSocialChange = (e) => {
    setFormData({
      ...formData,
      socialLinks: { ...formData.socialLinks, [e.target.name]: e.target.value },
    });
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
    setFormData({
      ...formData,
      [section]: formData[section].filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      toast.success('Resume data saved successfully', {
        description: 'Your resume data has been updated.',
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to save resume data', {
        description: error.message || 'Please try again.',
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generatePDF = async () => {
    try {
      setIsLoading(true);
      const response = await generateResume(token);
      const data = response.user;

      // Create PDF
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

      // Upload to Appwrite
      const file = new File([pdfBlob], `${user.id}_resume.pdf`, { type: 'application/pdf' });
      const fileResponse = await storage.createFile('resumes', 'unique()', file);
      const resumeUrl = `${config.appwriteEndpoint}/storage/buckets/resumes/files/${fileResponse.$id}/view?project=${config.appwriteProjectId}`;

      // Update user profile with resume URL
      await updateProfile({ resumeUrl }, token);

      // Trigger download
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

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  if (!user || user.role !== 'jobseeker') {
    return <div className="min-h-screen flex items-center justify-center">Unauthorized</div>;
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
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">Resume Builder</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Bio */}
              <div>
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Write a short professional bio (max 500 characters)"
                  rows={4}
                  maxLength={500}
                />
              </div>
              {/* Contact Info */}
              <div>
                <Label>Contact Information</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.contactInfo.phone}
                      onChange={handleContactChange}
                      placeholder="+1234567890"
                    />
                  </div>
                  <div>
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      name="address"
                      value={formData.contactInfo.address}
                      onChange={handleContactChange}
                      placeholder="City, State, Country"
                    />
                  </div>
                  <div>
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      name="website"
                      value={formData.contactInfo.website}
                      onChange={handleContactChange}
                      placeholder="https://yourwebsite.com"
                    />
                  </div>
                </div>
              </div>
              {/* Social Links */}
              <div>
                <Label>Social Links</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div>
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input
                      id="linkedin"
                      name="linkedin"
                      value={formData.socialLinks.linkedin}
                      onChange={handleSocialChange}
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>
                  <div>
                    <Label htmlFor="twitter">Twitter</Label>
                    <Input
                      id="twitter"
                      name="twitter"
                      value={formData.socialLinks.twitter}
                      onChange={handleSocialChange}
                      placeholder="https://twitter.com/username"
                    />
                  </div>
                  <div>
                    <Label htmlFor="github">GitHub</Label>
                    <Input
                      id="github"
                      name="github"
                      value={formData.socialLinks.github}
                      onChange={handleSocialChange}
                      placeholder="https://github.com/username"
                    />
                  </div>
                </div>
              </div>
              {/* Skills */}
              <div>
                <Label>Skills</Label>
                {formData.skills.map((skill, index) => (
                  <div key={index} className="flex gap-4 mb-2 items-center">
                    <Input
                      placeholder="Skill (e.g., React)"
                      value={skill.name}
                      onChange={(e) => handleChange(e, 'skills', index, 'name')}
                    />
                    <Select
                      value={skill.proficiency}
                      onValueChange={(value) => handleChange({ target: { value } }, 'skills', index, 'proficiency')}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Proficiency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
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
                <Button type="button" variant="outline" onClick={() => addEntry('skills')}>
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
                    />
                    <Input
                      placeholder="Institution"
                      value={edu.institution}
                      onChange={(e) => handleChange(e, 'education', index, 'institution')}
                    />
                    <Input
                      type="date"
                      placeholder="Start Date"
                      value={edu.startDate ? edu.startDate.split('T')[0] : ''}
                      onChange={(e) => handleChange(e, 'education', index, 'startDate')}
                    />
                    <Input
                      type="date"
                      placeholder="End Date"
                      value={edu.endDate ? edu.endDate.split('T')[0] : ''}
                      onChange={(e) => handleChange(e, 'education', index, 'endDate')}
                    />
                    <Textarea
                      placeholder="Description (e.g., Relevant coursework)"
                      value={edu.description}
                      onChange={(e) => handleChange(e, 'education', index, 'description')}
                      rows={3}
                    />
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
                <Button type="button" variant="outline" onClick={() => addEntry('education')}>
                  Add Education
                </Button>
              </div>
              {/* Experience */}
              <div>
                <Label>Experience</Label>
                {formData.experience.map((exp, index) => (
                  <div key={index} className="border p-4 rounded-md mb-4 space-y-2">
                    <Input
                      placeholder="Job Title"
                      value={exp.title}
                      onChange={(e) => handleChange(e, 'experience', index, 'title')}
                    />
                    <Input
                      placeholder="Company"
                      value={exp.company}
                      onChange={(e) => handleChange(e, 'experience', index, 'company')}
                    />
                    <Input
                      placeholder="Location"
                      value={exp.location}
                      onChange={(e) => handleChange(e, 'experience', index, 'location')}
                    />
                    <Input
                      type="date"
                      placeholder="Start Date"
                      value={exp.startDate ? exp.startDate.split('T')[0] : ''}
                      onChange={(e) => handleChange(e, 'experience', index, 'startDate')}
                    />
                    <Input
                      type="date"
                      placeholder="End Date"
                      value={exp.endDate ? exp.endDate.split('T')[0] : ''}
                      onChange={(e) => handleChange(e, 'experience', index, 'endDate')}
                    />
                    <Textarea
                      placeholder="Description (e.g., Responsibilities and achievements)"
                      value={exp.description}
                      onChange={(e) => handleChange(e, 'experience', index, 'description')}
                      rows={4}
                    />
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
                <Button type="button" variant="outline" onClick={() => addEntry('experience')}>
                  Add Experience
                </Button>
              </div>
              {/* Projects */}
              <div>
                <Label>Projects</Label>
                {formData.projects.map((proj, index) => (
                  <div key={index} className="border p-4 rounded-md mb-4 space-y-2">
                    <Input
                      placeholder="Project Title"
                      value={proj.title}
                      onChange={(e) => handleChange(e, 'projects', index, 'title')}
                    />
                    <Input
                      placeholder="Project Link (e.g., GitHub, live demo)"
                      value={proj.link}
                      onChange={(e) => handleChange(e, 'projects', index, 'link')}
                    />
                    <Input
                      type="date"
                      placeholder="Start Date"
                      value={proj.startDate ? proj.startDate.split('T')[0] : ''}
                      onChange={(e) => handleChange(e, 'projects', index, 'startDate')}
                    />
                    <Input
                      type="date"
                      placeholder="End Date"
                      value={proj.endDate ? proj.endDate.split('T')[0] : ''}
                      onChange={(e) => handleChange(e, 'projects', index, 'endDate')}
                    />
                    <Textarea
                      placeholder="Description (e.g., Technologies used, impact)"
                      value={proj.description}
                      onChange={(e) => handleChange(e, 'projects', index, 'description')}
                      rows={4}
                    />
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
                <Button type="button" variant="outline" onClick={() => addEntry('projects')}>
                  Add Project
                </Button>
              </div>
              {/* Certifications */}
              <div>
                <Label>Certifications</Label>
                {formData.certifications.map((cert, index) => (
                  <div key={index} className="border p-4 rounded-md mb-4 space-y-2">
                    <Input
                      placeholder="Certification Name"
                      value={cert.name}
                      onChange={(e) => handleChange(e, 'certifications', index, 'name')}
                    />
                    <Input
                      placeholder="Issuer"
                      value={cert.issuer}
                      onChange={(e) => handleChange(e, 'certifications', index, 'issuer')}
                    />
                    <Input
                      type="date"
                      placeholder="Issue Date"
                      value={cert.issueDate ? cert.issueDate.split('T')[0] : ''}
                      onChange={(e) => handleChange(e, 'certifications', index, 'issueDate')}
                    />
                    <Input
                      placeholder="Credential ID"
                      value={cert.credentialId}
                      onChange={(e) => handleChange(e, 'certifications', index, 'credentialId')}
                    />
                    <Input
                      placeholder="Credential URL"
                      value={cert.credentialUrl}
                      onChange={(e) => handleChange(e, 'certifications', index, 'credentialUrl')}
                    />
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
                <Button type="button" variant="outline" onClick={() => addEntry('certifications')}>
                  Add Certification
                </Button>
              </div>
              {/* Action Buttons */}
              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Resume Data'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setPreviewOpen(true)}>
                  Preview Resume
                </Button>
                <Button type="button" variant="outline" onClick={generatePDF} disabled={isLoading}>
                  {isLoading ? 'Generating...' : 'Download Resume PDF'}
                </Button>
              </div>
            </form>
            {/* Resume Preview Dialog */}
            <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Resume Preview</DialogTitle>
                </DialogHeader>
                <div className="p-4 bg-white border rounded-md">
                  <h1 className="text-2xl font-bold">{user.name}</h1>
                  <p className="text-sm text-gray-600">
                    {formData.contactInfo.phone} | {formData.contactInfo.address} | {formData.contactInfo.website} | {user.email} | 
                    {formData.socialLinks.linkedin && <a href={formData.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary">LinkedIn</a>} | 
                    {formData.socialLinks.github && <a href={formData.socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-primary">GitHub</a>} | 
                    {formData.socialLinks.twitter && <a href={formData.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-primary">Twitter</a>}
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
  );
}

export default ResumeBuilder;