// frontend/src/components/employer/JobPostForm.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/sonner';
import { createJob, updateJob, getJobById } from '@/api/jobs';
import { getPaymentConfig } from '@/api/payments';
import { useAuth } from '@/hooks/useAuth';

const industries = [
  { value: 'it-non-it', label: 'IT & Non-IT Sectors' },
  { value: 'retail-sales', label: 'Retail & Sales' },
  { value: 'telecalling-bpo', label: 'Telecalling & BPO' },
  { value: 'delivery-logistics', label: 'Delivery & Logistics' },
  { value: 'hospitality-hotel', label: 'Hospitality & Hotel' },
  { value: 'office-assistant', label: 'Office Assistant Roles' },
  { value: 'house-help', label: 'House Help & Domestic Workers' },
  { value: 'small-business', label: 'Small Business Staffing' },
  { value: 'internships-entry', label: 'Internships & Entry-level' },
];
const workModes = [
  { value: 'office', label: 'Work from Office' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'remote', label: 'Remote' },
];
const experienceLevels = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
];

const JobPostForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, token } = useAuth();
  console.log('Token in JobPostForm:', token);
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    salary: '',
    jobType: 'full-time',
    workMode: [],
    industry: [],
    experienceLevel: [],
    skills: '',
    expiresAt: '',
    isFeatured: false,
  });
  const [paymentConfig, setPaymentConfig] = useState(null);

  const { data: job, isLoading: isJobLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => getJobById(id),
    enabled: isEditMode,
  });

  const { data: configData, isLoading: isConfigLoading } = useQuery({
    queryKey: ['paymentConfig'],
    queryFn: () => getPaymentConfig(token),
    enabled: !!user && user.role === 'employer',
  });

  useEffect(() => {
    if (configData) {
      setPaymentConfig(configData.paymentConfig);
    }
  }, [configData]);

  useEffect(() => {
    if (isEditMode && job) {
      setFormData({
        title: job.title || '',
        description: job.description || '',
        location: job.location || '',
        salary: job.salary ? job.salary.toString() : '',
        jobType: job.jobType || 'full-time',
        workMode: job.workMode || [],
        industry: job.industry || [],
        experienceLevel: job.experienceLevel || [],
        skills: job.skills ? job.skills.join(', ') : '',
        expiresAt: job.expiresAt ? new Date(job.expiresAt).toISOString().split('T')[0] : '',
        isFeatured: job.isFeatured || false,
      });
    }
  }, [job, isEditMode]);

  const createMutation = useMutation({
    mutationFn: (data) => createJob(data, token), // Pass token
    onSuccess: (data) => {
      if (formData.isFeatured) {
        navigate('/payments', { state: { jobId: data.job._id, type: 'featured_job', amount: paymentConfig?.featuredJobPrice.amount } });
      } else {
        toast.success('Job posted successfully');
        navigate('/employer/jobs');
      }
    },
    onError: (error) => {
      console.error('Create job error:', error);
      toast.error(error.message || 'Failed to post job');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateJob(id, data, token), // Pass token
    onSuccess: () => {
      toast.success('Job updated successfully');
      navigate('/employer/jobs');
    },
    onError: (error) => {
      console.error('Update job error:', error);
      toast.error(error.message || 'Failed to update job');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Token being sent:', token); // Debug log
    const payload = {
      ...formData,
      salary: parseFloat(formData.salary) || 0,
      skills: formData.skills.split(',').map((s) => s.trim()).filter(Boolean),
    };
    if (isEditMode) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleCheckboxChange = (type, value, checked) => {
    setFormData((prev) => {
      const updatedArray = checked
        ? [...prev[type], value]
        : prev[type].filter((item) => item !== value);
      return { ...prev, [type]: updatedArray };
    });
  };

  if (!user || user.role !== 'employer') {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Unauthorized: Only employers can post jobs.
      </div>
    );
  }

  if (isEditMode && isJobLoading || isConfigLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary text-lg font-medium">
        Loading...
      </div>
    );
  }

  return (
    <div className="container py-8">
      <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-900 dark:text-white">
            {isEditMode ? 'Edit Job Posting' : 'Post a New Job'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="title" className="text-gray-900 dark:text-white">Job Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter job title"
                className="mt-1 rounded-lg border-gray-200 dark:border-gray-700"
                required
              />
            </div>
            <div>
              <Label htmlFor="description" className="text-gray-900 dark:text-white">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter job description"
                className="mt-1 rounded-lg border-gray-200 dark:border-gray-700"
                required
              />
            </div>
            <div>
              <Label htmlFor="location" className="text-gray-900 dark:text-white">Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Enter location (e.g., Bengaluru)"
                className="mt-1 rounded-lg border-gray-200 dark:border-gray-700"
                required
              />
            </div>
            <div>
              <Label htmlFor="salary" className="text-gray-900 dark:text-white">Salary (in Lakhs)</Label>
              <Input
                id="salary"
                type="number"
                value={formData.salary}
                onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                placeholder="Enter salary in lakhs(e.g., 5, 10)"
                className="mt-1 rounded-lg border-gray-200 dark:border-gray-700"
                required
              />
            </div>
            <div>
              <Label htmlFor="jobType" className="text-gray-900 dark:text-white">Job Type</Label>
              <Select
                value={formData.jobType}
                onValueChange={(value) => setFormData({ ...formData, jobType: value })}
              >
                <SelectTrigger className="mt-1 rounded-lg border-gray-200 dark:border-gray-700">
                  <SelectValue placeholder="Select job type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="internship">Internship</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-gray-900 dark:text-white">Work Mode</Label>
              <div className="mt-2 space-y-2">
                {workModes.map((mode) => (
                  <div key={mode.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`workMode-${mode.value}`}
                      checked={formData.workMode.includes(mode.value)}
                      onCheckedChange={(checked) => handleCheckboxChange('workMode', mode.value, checked)}
                    />
                    <Label htmlFor={`workMode-${mode.value}`} className="text-gray-600 dark:text-gray-300">
                      {mode.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-gray-900 dark:text-white">Industry</Label>
              <div className="mt-2 space-y-2">
                {industries.map((industry) => (
                  <div key={industry.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`industry-${industry.value}`}
                      checked={formData.industry.includes(industry.value)}
                      onCheckedChange={(checked) => handleCheckboxChange('industry', industry.value, checked)}
                    />
                    <Label htmlFor={`industry-${industry.value}`} className="text-gray-600 dark:text-gray-300">
                      {industry.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-gray-900 dark:text-white">Experience Level</Label>
              <div className="mt-2 space-y-2">
                {experienceLevels.map((level) => (
                  <div key={level.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`experienceLevel-${level.value}`}
                      checked={formData.experienceLevel.includes(level.value)}
                      onCheckedChange={(checked) => handleCheckboxChange('experienceLevel', level.value, checked)}
                    />
                    <Label htmlFor={`experienceLevel-${level.value}`} className="text-gray-600 dark:text-gray-300">
                      {level.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="skills" className="text-gray-900 dark:text-white">Skills (comma-separated)</Label>
              <Input
                id="skills"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                placeholder="Enter skills (e.g., JavaScript, Python)"
                className="mt-1 rounded-lg border-gray-200 dark:border-gray-700"
                required
              />
            </div>
            <div>
              <Label htmlFor="expiresAt" className="text-gray-900 dark:text-white">Expiration Date</Label>
              <Input
                id="expiresAt"
                type="date"
                value={formData.expiresAt}
                onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                className="mt-1 rounded-lg border-gray-200 dark:border-gray-700"
                required
              />
            </div>
            <div>
              <Label className="text-gray-900 dark:text-white">Feature Job</Label>
              <div className="mt-2 flex items-center gap-2">
                <Checkbox
                  id="isFeatured"
                  checked={formData.isFeatured}
                  onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
                />
                <Label htmlFor="isFeatured" className="text-gray-600 dark:text-gray-300">
                  Feature this job for {paymentConfig?.featuredJobPrice.amount} {paymentConfig?.featuredJobPrice.currency?.toUpperCase()} (30 days)
                </Label>
              </div>
            </div>
            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/employer/jobs')}
                className="rounded-lg border-gray-200 dark:border-gray-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary hover:bg-primary/90 text-white rounded-lg"
                disabled={createMutation.isLoading || updateMutation.isLoading}
              >
                {isEditMode ? 'Update Job' : 'Post Job'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default JobPostForm;