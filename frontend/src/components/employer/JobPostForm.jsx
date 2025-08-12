import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from '../ui/sonner';
import { createJob, updateJob } from '../../api/jobs';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

function JobPostForm({ job, isEdit = false }) {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: job?.title || '',
    description: job?.description || '',
    location: job?.location || '',
    salary: job?.salary || '',
    jobType: job?.jobType || 'full-time',
    experienceLevel: job?.experienceLevel || ['entry'],
    skills: job?.skills.join(', ') || '',
    expiresAt: job?.expiresAt.split('T')[0] || '',
    workMode: job?.workMode || ['office'],
    department: job?.department || [],
    companyType: job?.companyType || [],
  });
  const [step, setStep] = useState(1);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleMultiSelect = (name, value) => {
    setFormData((prev) => {
      const updatedArray = prev[name].includes(value)
        ? prev[name].filter((item) => item !== value)
        : [...prev[name], value];
      return { ...prev, [name]: updatedArray };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
      };
      if (isEdit) {
        await updateJob(job._id, data, token);
        toast.success('Job updated successfully', {
          action: { label: 'Close', onClick: () => {} },
        });
      } else {
        await createJob(data, token);
        toast.success('Job posted successfully', {
          action: { label: 'Close', onClick: () => {} },
        });
      }
      navigate('/applications');
    } catch (error) {
      toast.error('Failed to post job', {
        description: error.message || 'An error occurred while posting the job.',
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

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
            <CardTitle className="text-2xl font-bold text-primary">{isEdit ? 'Edit Job' : 'Post a New Job'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {step === 1 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <div>
                    <Label htmlFor="title">Job Title</Label>
                    <Input id="title" name="title" value={formData.title} onChange={handleChange} placeholder="e.g., Software Engineer" required />
                  </div>
                  <div>
                    <Label htmlFor="description">Job Description</Label>
                    <Textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={6} required />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" name="location" value={formData.location} onChange={handleChange} placeholder="e.g., Bengaluru" required />
                  </div>
                  <div>
                    <Label htmlFor="salary">Salary</Label>
                    <Input id="salary" name="salary" type="number" value={formData.salary} onChange={handleChange} placeholder="e.g., 1000000" required />
                  </div>
                  <div>
                    <Label>Job Type</Label>
                    <Select value={formData.jobType} onValueChange={(value) => setFormData({ ...formData, jobType: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select job type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Full-time</SelectItem>
                        <SelectItem value="part-time">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="remote">Remote</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </motion.div>
              )}
              {step === 2 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <div>
                    <Label>Experience Level</Label>
                    <div className="space-y-2">
                      {['entry', 'mid', 'senior', 'executive'].map((level) => (
                        <div key={level} className="flex items-center gap-2">
                          <Checkbox
                            id={level}
                            checked={formData.experienceLevel.includes(level)}
                            onCheckedChange={(checked) => handleMultiSelect('experienceLevel', level, checked)}
                          />
                          <label htmlFor={level} className="text-sm capitalize text-gray-600 dark:text-gray-300">
                            {level}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="skills">Skills (comma-separated)</Label>
                    <Input id="skills" name="skills" value={formData.skills} onChange={handleChange} placeholder="e.g., React, Node.js, MongoDB" />
                  </div>
                  <div>
                    <Label htmlFor="expiresAt">Expires At</Label>
                    <Input id="expiresAt" name="expiresAt" type="date" value={formData.expiresAt} onChange={handleChange} required />
                  </div>
                  <div>
                    <Label>Work Mode</Label>
                    <div className="space-y-2">
                      {['office', 'hybrid', 'remote', 'temp-wfh'].map((mode) => (
                        <div key={mode} className="flex items-center gap-2">
                          <Checkbox
                            id={mode}
                            checked={formData.workMode.includes(mode)}
                            onCheckedChange={(checked) => handleMultiSelect('workMode', mode, checked)}
                          />
                          <label htmlFor={mode} className="text-sm capitalize text-gray-600 dark:text-gray-300">
                            {mode.replace('-', ' ')}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
              {step === 3 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <div>
                    <Label>Department</Label>
                    <div className="space-y-2">
                      {['engineering-hardware', 'engineering-software', 'it-security', 'sales', 'data-science', 'project-management', 'analytics', 'hr', 'marketing', 'retail-sales', 'telecalling-bpo', 'delivery-logistics', 'hospitality-hotel', 'office-assistant', 'house-help', 'small-business', 'internships-entry'].map((dept) => (
                        <div key={dept} className="flex items-center gap-2">
                          <Checkbox
                            id={dept}
                            checked={formData.department.includes(dept)}
                            onCheckedChange={(checked) => handleMultiSelect('department', dept, checked)}
                          />
                          <label htmlFor={dept} className="text-sm capitalize text-gray-600 dark:text-gray-300">
                            {dept.replace('-', ' ')}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Company Type</Label>
                    <div className="space-y-2">
                      {['foreign-mnc', 'corporate', 'indian-mnc', 'startup', 'fortune-500', 'unicorn', 'fintech'].map((type) => (
                        <div key={type} className="flex items-center gap-2">
                          <Checkbox
                            id={type}
                            checked={formData.companyType.includes(type)}
                            onCheckedChange={(checked) => handleMultiSelect('companyType', type, checked)}
                          />
                          <label htmlFor={type} className="text-sm capitalize text-gray-600 dark:text-gray-300">
                            {type.replace('-', ' ')}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
              <div className="flex justify-between mt-6">
                {step > 1 && <Button type="button" onClick={prevStep} variant="outline" className="rounded-lg border-gray-400 dark:border-gray-900">Previous</Button>}
                {step < 3 ? (
                  <Button type="button" onClick={nextStep} className="bg-primary hover:bg-primary/90 text-white rounded-lg">Next</Button>
                ) : (
                  <Button type="submit" className="bg-primary hover:bg-primary/90 text-white rounded-lg">
                    {isEdit ? 'Update Job' : 'Post Job'}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default JobPostForm;