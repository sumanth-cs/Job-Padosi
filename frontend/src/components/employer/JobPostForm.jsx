import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { toast } from '../ui/sonner';
import { createJob } from '../../api/jobs';
import { useAuth } from '../../hooks/useAuth';

function JobPostForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    salary: '',
    jobType: '',
    experienceLevel: '',
    skills: '',
    expiresAt: '',
    workMode: [],
    department: [],
    companyType: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { token } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name) => (value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleMultiSelectChange = (name) => (value) => {
    setFormData({ ...formData, [name]: value });
  };

  const validateForm = () => {
    if (!formData.title || formData.title.length < 3) {
      toast.error('Job title must be at least 3 characters long');
      return false;
    }
    if (!formData.description || formData.description.length < 20) {
      toast.error('Job description must be at least 20 characters long');
      return false;
    }
    if (!formData.location) {
      toast.error('Location is required');
      return false;
    }
    if (!formData.salary || Number(formData.salary) < 0) {
      toast.error('Salary must be a positive number');
      return false;
    }
    if (!formData.jobType) {
      toast.error('Job type is required');
      return false;
    }
    if (!formData.experienceLevel) {
      toast.error('Experience level is required');
      return false;
    }
    if (!formData.skills || formData.skills.split(',').map(s => s.trim()).filter(s => s).length === 0) {
      toast.error('At least one skill is required');
      return false;
    }
    if (!formData.expiresAt || new Date(formData.expiresAt) <= new Date()) {
      toast.error('Expiration date must be in the future');
      return false;
    }
    if (!formData.workMode.length) {
      toast.error('At least one work mode is required');
      return false;
    }
    if (!formData.department.length) {
      toast.error('At least one department is required');
      return false;
    }
    if (!formData.companyType.length) {
      toast.error('At least one company type is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const jobData = {
        ...formData,
        salary: Number(formData.salary),
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
      };
      await createJob(jobData, token);
      toast.success('Job Posted', {
        description: 'Your job has been posted successfully and is pending approval.',
        action: { label: 'Close', onClick: () => {} },
      });
      setFormData({
        title: '',
        description: '',
        location: '',
        salary: '',
        jobType: '',
        experienceLevel: '',
        skills: '',
        expiresAt: '',
        workMode: [],
        department: [],
        companyType: [],
      });
      setShowPreview(false);
    } catch (error) {
      toast.error('Failed to post job', {
        description: error.message || 'An error occurred while posting the job.',
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">
              Post a Job
            </CardTitle>
          </CardHeader>
          <CardContent>
            {showPreview ? (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold">{formData.title}</h3>
                <p className="text-muted-foreground">{formData.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold">Location</h4>
                    <p>{formData.location || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Salary</h4>
                    <p>{formData.salary ? `$${Number(formData.salary).toLocaleString()}` : 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Job Type</h4>
                    <p className="capitalize">{formData.jobType || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Experience Level</h4>
                    <p className="capitalize">{formData.experienceLevel || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Work Mode</h4>
                    <p>{formData.workMode.join(', ') || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Department</h4>
                    <p>{formData.department.join(', ') || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Company Type</h4>
                    <p>{formData.companyType.join(', ') || 'Not specified'}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold">Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.split(',').map(s => s.trim()).filter(s => s).map((skill, i) => (
                      <Badge key={i} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold">Expires On</h4>
                  <p>{formData.expiresAt ? new Date(formData.expiresAt).toLocaleDateString() : 'Not specified'}</p>
                </div>
                <Button onClick={() => setShowPreview(false)} className="w-full">
                  Back to Form
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <Label htmlFor="title">Job Title</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="e.g., Software Engineer"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe the job responsibilities and requirements"
                      rows={6}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="e.g., Remote, New York, NY"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="salary">Salary ($)</Label>
                    <Input
                      id="salary"
                      name="salary"
                      type="number"
                      min="0"
                      value={formData.salary}
                      onChange={handleChange}
                      placeholder="e.g., 80000"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="jobType">Job Type</Label>
                    <Select onValueChange={handleSelectChange('jobType')} value={formData.jobType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select job type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Full-Time</SelectItem>
                        <SelectItem value="part-time">Part-Time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="remote">Remote</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="experienceLevel">Experience Level</Label>
                    <Select onValueChange={handleSelectChange('experienceLevel')} value={formData.experienceLevel}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select experience level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entry">Entry</SelectItem>
                        <SelectItem value="mid">Mid</SelectItem>
                        <SelectItem value="senior">Senior</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="workMode">Work Mode</Label>
                    <Select
                      multiple
                      value={formData.workMode}
                      onValueChange={handleMultiSelectChange('workMode')}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select work modes" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="office">Office</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                        <SelectItem value="remote">Remote</SelectItem>
                        <SelectItem value="temp-wfh">Temporary WFH</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="department">Department</Label>
                    <Select
                      multiple
                      value={formData.department}
                      onValueChange={handleMultiSelectChange('department')}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select departments" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="engineering-hardware">Engineering (Hardware)</SelectItem>
                        <SelectItem value="engineering-software">Engineering (Software)</SelectItem>
                        <SelectItem value="it-security">IT Security</SelectItem>
                        <SelectItem value="sales">Sales</SelectItem>
                        <SelectItem value="data-science">Data Science</SelectItem>
                        <SelectItem value="project-management">Project Management</SelectItem>
                        <SelectItem value="analytics">Analytics</SelectItem>
                        <SelectItem value="hr">Human Resources</SelectItem>
                        <SelectItem value="marketing">Marketing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="companyType">Company Type</Label>
                    <Select
                      multiple
                      value={formData.companyType}
                      onValueChange={handleMultiSelectChange('companyType')}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select company types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="foreign-mnc">Foreign MNC</SelectItem>
                        <SelectItem value="corporate">Corporate</SelectItem>
                        <SelectItem value="indian-mnc">Indian MNC</SelectItem>
                        <SelectItem value="startup">Startup</SelectItem>
                        <SelectItem value="fortune-500">Fortune 500</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="skills">Skills (comma-separated)</Label>
                    <Input
                      id="skills"
                      name="skills"
                      value={formData.skills}
                      onChange={handleChange}
                      placeholder="e.g., React, Node.js, JavaScript"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="expiresAt">Expiration Date</Label>
                    <Input
                      id="expiresAt"
                      name="expiresAt"
                      type="date"
                      value={formData.expiresAt}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowPreview(true)}
                    disabled={isLoading}
                  >
                    Preview
                  </Button>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Posting...' : 'Post Job'}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default JobPostForm;