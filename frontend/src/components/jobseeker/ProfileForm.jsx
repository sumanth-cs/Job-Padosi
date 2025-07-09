import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { useToast } from '../ui/sonner';
import { updateProfile } from '../../api/profiles';
import { uploadFile, getFileUrl } from '../../lib/appwrite/storage';
import { useAuth } from '../../hooks/useAuth';

// ProfileForm for job seekers to update personal info, skills, and resume
function ProfileForm({ profile, showDetails = false }) {
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    skills: profile?.skills.join(', ') || '',
    experience: profile?.experience || [],
    certifications: profile?.certifications || [],
    resumeUrl: profile?.resumeUrl || '',
  });
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { token } = useAuth();
  const { toast } = useToast();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleExperienceChange = (index, field, value) => {
    const updatedExperience = [...formData.experience];
    updatedExperience[index][field] = value;
    setFormData({ ...formData, experience: updatedExperience });
  };

  const addExperience = () => {
    setFormData({
      ...formData,
      experience: [...formData.experience, { title: '', company: '', startDate: '', endDate: '', description: '' }],
    });
  };

  const handleCertificationChange = (index, field, value) => {
    const updatedCertifications = [...formData.certifications];
    updatedCertifications[index][field] = value;
    setFormData({ ...formData, certifications: updatedCertifications });
  };

  const addCertification = () => {
    setFormData({
      ...formData,
      certifications: [...formData.certifications, { name: '', issuer: '', issueDate: '' }],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let resumeUrl = formData.resumeUrl;
      if (file) {
        // Validate file type and size
        if (file.type !== 'application/pdf') {
          throw new Error('Only PDF files are allowed');
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error('File size must be less than 5MB');
        }
        const fileId = await uploadFile(file, 'resumes');
        resumeUrl = await getFileUrl(fileId);
      }

      const data = {
        ...formData,
        skills: formData.skills.split(',').map((s) => s.trim()).filter((s) => s),
        resumeUrl,
      };
      await updateProfile(data, token);
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been updated successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update profile.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      {!showDetails ? (
        <>
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />
          </div>
          <div>
            <Label htmlFor="resume">Resume (PDF, max 5MB)</Label>
            <Input
              id="resume"
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files[0])}
            />
            {formData.resumeUrl && (
              <a href={formData.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                View Current Resume
              </a>
            )}
          </div>
        </>
      ) : (
        <>
          <div>
            <Label htmlFor="skills">Skills (comma-separated)</Label>
            <Input
              id="skills"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="e.g., React, Node.js"
            />
          </div>
          <div>
            <Label>Experience</Label>
            {formData.experience.map((exp, index) => (
              <div key={index} className="space-y-2 border p-4 rounded-md mb-4">
                <Input
                  placeholder="Job Title"
                  value={exp.title}
                  onChange={(e) => handleExperienceChange(index, 'title', e.target.value)}
                />
                <Input
                  placeholder="Company"
                  value={exp.company}
                  onChange={(e) => handleExperienceChange(index, 'company', e.target.value)}
                />
                <Input
                  type="date"
                  placeholder="Start Date"
                  value={exp.startDate ? exp.startDate.split('T')[0] : ''}
                  onChange={(e) => handleExperienceChange(index, 'startDate', e.target.value)}
                />
                <Input
                  type="date"
                  placeholder="End Date"
                  value={exp.endDate ? exp.endDate.split('T')[0] : ''}
                  onChange={(e) => handleExperienceChange(index, 'endDate', e.target.value)}
                />
                <Textarea
                  placeholder="Description"
                  value={exp.description}
                  onChange={(e) => handleExperienceChange(index, 'description', e.target.value)}
                />
              </div>
            ))}
            <Button type="button" onClick={addExperience} variant="outline">
              Add Experience
            </Button>
          </div>
          <div>
            <Label>Certifications</Label>
            {formData.certifications.map((cert, index) => (
              <div key={index} className="space-y-2 border p-4 rounded-md mb-4">
                <Input
                  placeholder="Certification Name"
                  value={cert.name}
                  onChange={(e) => handleCertificationChange(index, 'name', e.target.value)}
                />
                <Input
                  placeholder="Issuer"
                  value={cert.issuer}
                  onChange={(e) => handleCertificationChange(index, 'issuer', e.target.value)}
                />
                <Input
                  type="date"
                  placeholder="Issue Date"
                  value={cert.issueDate ? cert.issueDate.split('T')[0] : ''}
                  onChange={(e) => handleCertificationChange(index, 'issueDate', e.target.value)}
                />
              </div>
            ))}
            <Button type="button" onClick={addCertification} variant="outline">
              Add Certification
            </Button>
          </div>
        </>
      )}
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? 'Updating...' : 'Update Profile'}
      </Button>
    </motion.form>
  );
}

export default ProfileForm;