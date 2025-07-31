import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from '../ui/sonner';
import { updateProfile } from '../../api/profiles';
import { useAuth } from '../../hooks/useAuth';

function ProfileForm({ profile, showDetails = false }) {
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    bio: profile?.bio || '',
    contactInfo: profile?.contactInfo || { phone: '', address: '', website: '' },
    skills: profile?.skills || [{ name: '', proficiency: 'Beginner' }],
    experience: profile?.experience || [{ title: '', company: '', location: '', startDate: '', endDate: '', description: '' }],
    education: profile?.education || [{ degree: '', institution: '', startDate: '', endDate: '', description: '' }],
    certifications: profile?.certifications || [{ name: '', issuer: '', issueDate: '', credentialId: '', credentialUrl: '' }],
    projects: profile?.projects || [{ title: '', description: '', link: '', startDate: '', endDate: '' }],
    socialLinks: profile?.socialLinks || { linkedin: '', twitter: '', github: '' },
  });
  const [isLoading, setIsLoading] = useState(false);
  const { token } = useAuth();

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
      toast.success('Profile Updated', {
        description: 'Your profile has been updated successfully.',
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to update profile', {
        description: error.message || 'Please try again.',
        action: { label: 'Close', onClick: () => {} },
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
        </>
      ) : (
        <>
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
        </>
      )}
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? 'Updating...' : 'Update Profile'}
      </Button>
    </motion.form>
  );
}

export default ProfileForm;