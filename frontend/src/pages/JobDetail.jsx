import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { getJobById, applyForJob } from '@/api/jobs';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/sonner';
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';

const JobDetail = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [applicationData, setApplicationData] = useState({
    resumeUrl: '',
    coverLetter: '',
  });

  const {
    data: job,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['job', id],
    queryFn: () => getJobById(id),
    retry: false,
  });

  useEffect(() => {
    if (error) {
      toast.error(error.message || 'Job not found or invalid company data', {
        action: { label: 'Close', onClick: () => {} },
      });
    }
  }, [error]);

  const handleApply = async () => {
    if (!user || !token) {
      toast.warning('Please log in to apply for this job', {
        action: { label: 'Login', onClick: () => navigate('/login') },
      });
      return;
    }
    if (user.role !== 'jobseeker') {
      toast.error('Only job seekers can apply for jobs', {
        action: { label: 'Close', onClick: () => {} },
      });
      return;
    }
    if (!applicationData.resumeUrl || !applicationData.coverLetter) {
      toast.warning('Please provide a resume URL and cover letter', {
        action: { label: 'Close', onClick: () => {} },
      });
      return;
    }
    try {
      await applyForJob(id, { jobId: id, ...applicationData }, token);
      toast.success('Application submitted successfully!', {
        action: { label: 'Close', onClick: () => {} },
      });
      navigate('/applications');
    } catch (error) {
      toast.error(error.message || 'Failed to submit application', {
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="space-y-4">
          <div className="h-10 w-1/3 bg-secondary/20 rounded animate-pulse" />
          <div className="h-6 w-1/4 bg-secondary/20 rounded animate-pulse" />
          <div className="h-4 w-full bg-secondary/20 rounded animate-pulse" />
          <div className="h-4 w-5/6 bg-secondary/20 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!job || !job.job) {
    return (
      <div className="container py-8 text-center">
        <h2 className="text-2xl font-bold">Job not found</h2>
        <p className="text-muted-foreground">
          The job you're looking for doesn't exist or has been removed.
        </p>
      </div>
    );
  }

  const jobData = job.job;
  const companyName = jobData.companyId?.companyName || 'Unknown';
  const companyInitial = companyName.charAt(0).toUpperCase() || '?';
  const companyIndustry = jobData.companyId?.industry || 'Technology Company';
  const companySize = jobData.companyId?.size || 'Not specified';
  const companyWebsite = jobData.companyId?.website || null;

  return (
    <div className="container py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl">{jobData.title}</CardTitle>
                  <p className="text-muted-foreground">{companyName}</p>
                </div>
                <Badge variant="outline" className="capitalize">
                  {jobData.jobType}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">Job Description</h3>
                <p className="text-muted-foreground">{jobData.description}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Location</h3>
                  <p className="text-muted-foreground">{jobData.location}</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Salary</h3>
                  <p className="text-muted-foreground">
                    {jobData.salary ? `$${jobData.salary.toLocaleString()}` : 'Not specified'}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Experience Level</h3>
                  <p className="text-muted-foreground capitalize">
                    {jobData.experienceLevel}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Posted On</h3>
                  <p className="text-muted-foreground">
                    {new Date(jobData.postedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {jobData.skills?.map((skill, i) => (
                    <Badge key={i} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
              {user?.role === 'jobseeker' && (
                <div>
                  <h3 className="font-semibold mb-2">Apply for this Job</h3>
                  <div className="space-y-4">
                    <Input
                      placeholder="Resume URL (e.g., https://your-resume.pdf)"
                      value={applicationData.resumeUrl}
                      onChange={(e) => setApplicationData({ ...applicationData, resumeUrl: e.target.value })}
                    />
                    <textarea
                      className="w-full p-2 border rounded"
                      placeholder="Cover Letter"
                      value={applicationData.coverLetter}
                      onChange={(e) => setApplicationData({ ...applicationData, coverLetter: e.target.value })}
                      rows={4}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-md bg-secondary flex items-center justify-center text-primary font-medium text-2xl">
                  {companyInitial}
                </div>
                <div>
                  <h3 className="font-semibold">{companyName}</h3>
                  <p className="text-sm text-muted-foreground">{companyIndustry}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Size:</span>
                  <span>{companySize}</span>
                </div>
                {companyWebsite && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Website:</span>
                    <a
                      href={companyWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {companyWebsite.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          {user?.role === 'jobseeker' && (
            <Button
              onClick={handleApply}
              size="lg"
              className="w-full animate-bounce hover:animate-none"
            >
              Apply Now
            </Button>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Similar Jobs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                More jobs from {companyName} coming soon.
              </p>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
};

export default JobDetail;