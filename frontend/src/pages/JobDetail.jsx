import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { MapPin, DollarSign, Briefcase, Calendar, Users, Globe, Building, Bookmark, Share2 } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getJobById, applyForJob, getSimilarJobs, saveJob } from '@/api/jobs';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/sonner';
import { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import JobCard from '@/components/common/JobCard';

const JobDetail = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [applicationData, setApplicationData] = useState({
    resumeUrl: '',
    coverLetter: '',
  });
  const [isSaved, setIsSaved] = useState(false);

  const { data: job, isLoading, error } = useQuery({
    queryKey: ['job', id],
    queryFn: () => getJobById(id),
    retry: false,
  });

  const { data: similarJobs, isLoading: similarJobsLoading } = useQuery({
    queryKey: ['similarJobs', id],
    queryFn: () => getSimilarJobs(id),
    enabled: !!job?.job,
  });

  const saveJobMutation = useMutation({
    mutationFn: () => saveJob(id, token),
    onSuccess: () => {
      setIsSaved(true);
      toast.success('Job saved successfully!');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to save job');
    },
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

  const handleSaveJob = () => {
    if (!user || !token) {
      toast.warning('Please log in to save this job', {
        action: { label: 'Login', onClick: () => navigate('/login') },
      });
      return;
    }
    if (user.role !== 'jobseeker') {
      toast.error('Only job seekers can save jobs', {
        action: { label: 'Close', onClick: () => {} },
      });
      return;
    }
    saveJobMutation.mutate();
  };

  const handleShareJob = () => {
    const shareUrl = `${window.location.origin}/jobs/${id}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      toast.success('Job URL copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy job URL');
    });
  };

  if (isLoading) {
    return (
      <div className="container py-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <div className="h-10 w-1/3 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
          <div className="h-6 w-1/4 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
          <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
          <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  if (!job || !job.job) {
    return (
      <div className="container py-8 px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Job Not Found</h2>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          The job you're looking for doesn't exist or has been removed.
        </p>
      </div>
    );
  }

  const jobData = job.job;
  const companyName = jobData.companyId?.companyName || 'Unknown';
  const companyLogo = jobData.companyId?.companyLogoUrl || null;
  const companyInitial = companyName.charAt(0).toUpperCase() || '?';
  const companyIndustry = jobData.companyId?.industry || 'Technology Company';
  const companySize = jobData.companyId?.size || 'Not specified';
  const companyWebsite = jobData.companyId?.website || null;
  const companyDescription = jobData.companyId?.description || 'No company description available.';
  const companyLocation = jobData.companyId?.location || 'Not specified';

  return (
    <div className="container py-8 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8"
      >
        <div className="lg:col-span-2 space-y-6">
          <Card className="border border-gray-200 dark:border-gray-700 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 bg-gradient-to-b from-white to-gray-50 dark:from-gray-800 dark:to-gray-900">
            <CardHeader className="p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex-1">
                  <CardTitle className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white line-clamp-1">{jobData.title}</CardTitle>
                  <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-1">{companyName}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Posted {formatDistanceToNow(new Date(jobData.postedAt), { addSuffix: true })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="capitalize border-primary text-primary px-2 py-0.5 text-xs">
                    {jobData.jobType}
                  </Badge>
                  {jobData.isFeatured && (
                    <Badge variant="outline" className="flex items-center gap-1 border-yellow-500 text-yellow-500 px-2 py-0.5 text-xs">
                      <Star className="w-3 h-3" />
                      Featured
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white mb-2">Job Description</h3>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{jobData.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{jobData.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  <DollarSign className="h-4 w-4 text-primary" />
                  <span>{jobData.salary ? `₹${jobData.salary.toLocaleString()} LPA` : 'Not specified'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  <Briefcase className="h-4 w-4 text-primary" />
                  <span className="capitalize">{jobData.experienceLevel.join(', ')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>Apply by {new Date(jobData.expiresAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white mb-2">Work Mode</h3>
                <div className="flex flex-wrap gap-2">
                  {jobData.workMode?.length > 0 ? (
                    jobData.workMode.map((mode, i) => (
                      <Badge key={i} variant="secondary" className="bg-primary/10 text-primary px-2 py-0.5 text-xs capitalize">
                        {mode}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-gray-600 dark:text-gray-300">Not specified</span>
                  )}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white mb-2">Industry</h3>
                <div className="flex flex-wrap gap-2">
                  {jobData.industry?.length > 0 ? (
                    jobData.industry.map((industry, i) => (
                      <Badge key={i} variant="secondary" className="bg-primary/10 text-primary px-2 py-0.5 text-xs">
                        {industry}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-gray-600 dark:text-gray-300">Not specified</span>
                  )}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {jobData.skills?.length > 0 ? (
                    jobData.skills.map((skill, i) => (
                      <Badge
                        key={i}
                        variant="secondary"
                        className="bg-primary/10 text-primary hover:bg-primary/20 px-2 py-0.5 text-xs truncate"
                      >
                        {skill}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-gray-600 dark:text-gray-300">No skills specified</span>
                  )}
                </div>
              </div>
              {user?.role === 'jobseeker' && (
                <div>
                  <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white mb-2">Apply for this Job</h3>
                  <div className="space-y-4">
                    <Input
                      placeholder="Resume URL (e.g., https://your-resume.pdf)"
                      value={applicationData.resumeUrl}
                      onChange={(e) => setApplicationData({ ...applicationData, resumeUrl: e.target.value })}
                      className="rounded-lg border-gray-200 dark:border-gray-700"
                    />
                    <Textarea
                      placeholder="Cover Letter"
                      value={applicationData.coverLetter}
                      onChange={(e) => setApplicationData({ ...applicationData, coverLetter: e.target.value })}
                      rows={5}
                      className="rounded-lg border-gray-200 dark:border-gray-700"
                    />
                    <Button
                      onClick={handleApply}
                      className="w-full bg-primary hover:bg-primary/90 text-white py-2 rounded-lg shadow-sm"
                      disabled={saveJobMutation.isLoading}
                    >
                      Submit Application
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="border border-gray-200 dark:border-gray-700 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 bg-gradient-to-b from-white to-gray-50 dark:from-gray-800 dark:to-gray-900">
            <CardHeader className="p-6">
              <CardTitle className="text-base sm:text-lg text-gray-900 dark:text-white">About {companyName}</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                {companyLogo ? (
                  <img
                    src={companyLogo}
                    alt={`${companyName} logo`}
                    className="h-12 w-12 sm:h-14 sm:w-14 rounded-md object-contain border border-gray-200 dark:border-gray-600"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className="h-12 w-12 sm:h-14 sm:w-14 rounded-md bg-primary/10 flex items-center justify-center text-primary font-medium text-lg sm:text-xl"
                  style={{ display: companyLogo ? 'none' : 'flex' }}
                >
                  {companyInitial}
                </div>
                <div>
                  <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white">{companyName}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{companyIndustry}</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">{companyDescription}</p>
              <div className="space-y-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{companyLocation}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  <span>{companySize}</span>
                </div>
                {companyWebsite && (
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-primary" />
                    <a
                      href={companyWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline truncate"
                    >
                      {companyWebsite.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          {user?.role === 'jobseeker' && (
            <div className="flex gap-4">
              <Button
                onClick={handleApply}
                size="lg"
                className="flex-1 bg-primary hover:bg-primary/90 text-white py-2 rounded-lg shadow-sm"
              >
                Apply Now
              </Button>
              <Button
                onClick={handleSaveJob}
                size="lg"
                variant={isSaved ? 'secondary' : 'outline'}
                className="flex-1 border-primary text-primary hover:bg-primary/10"
                disabled={saveJobMutation.isLoading}
              >
                <Bookmark className="w-4 h-4 mr-2" />
                {isSaved ? 'Saved' : 'Save Job'}
              </Button>
              <Button
                onClick={handleShareJob}
                size="lg"
                variant="outline"
                className="flex-1 border-primary text-primary hover:bg-primary/10"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          )}
          <Card className="border border-gray-200 dark:border-gray-700 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 bg-gradient-to-b from-white to-gray-50 dark:from-gray-800 dark:to-gray-900">
            <CardHeader className="p-6">
              <CardTitle className="text-base sm:text-lg text-gray-900 dark:text-white">Similar Jobs</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {similarJobsLoading ? (
                <div className="space-y-4">
                  {[...Array(2)].map((_, i) => (
                    <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : similarJobs?.jobs?.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {similarJobs.jobs.slice(0, 3).map((job) => (
                    <JobCard key={job._id} job={job} />
                  ))}
                </div>
              ) : (
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  No similar jobs found.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
};

export default JobDetail;
