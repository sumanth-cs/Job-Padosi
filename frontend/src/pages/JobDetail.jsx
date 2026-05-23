import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, DollarSign, Briefcase, Calendar, Users, Globe, Bookmark, Share2, Star, AlertCircle, UploadCloud, X } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getJobById, applyForJob, getSimilarJobs, saveJob, submitReport } from '@/api/jobs';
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
    resume: null,
    coverLetter: '',
  });
  const [errors, setErrors] = useState({
    resume: '',
    coverLetter: '',
  });
  const [isSaved, setIsSaved] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');

  const validateForm = () => {
    const newErrors = { resume: '', coverLetter: '' };
    let isValid = true;

    // Validate resume file
    if (!applicationData.resume) {
      newErrors.resume = 'Resume file is required';
      isValid = false;
    } else if (applicationData.resume.size > 5 * 1024 * 1024) {
      newErrors.resume = 'File size must be less than 5MB';
      isValid = false;
    }

    // Validate cover letter
    if (!applicationData.coverLetter.trim()) {
      newErrors.coverLetter = 'Cover letter is required';
      isValid = false;
    } else if (applicationData.coverLetter.length < 10) {
      newErrors.coverLetter = 'Cover letter must be at least 10 characters';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const { data: job, isLoading, error } = useQuery({
    queryKey: ['job', id],
    queryFn: () => getJobById(id),
    retry: false,
  });

  const { data: similarJobs, isLoading: similarJobsLoading } = useQuery({
    queryKey: ['similarJobs', id],
    queryFn: () => getSimilarJobs(id),
    enabled: !!job && !!token,
    onError: (error) => {
      console.error('Error fetching similar jobs:', error);
      toast.error(error.message || 'Failed to load similar jobs');
    },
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
      console.error('Error fetching job:', error);
      toast.error(error.message || 'Job not found or invalid company data', {
        action: { label: 'Close', onClick: () => {} },
      });
    }
    if (job) {
      ////console.log('Job data received:', job);
    }
  }, [error, job]);

  // const handleApply = async () => {
  //   if (!user || !token) {
  //     toast.warning('Please log in to apply for this job', {
  //       action: { label: 'Login', onClick: () => navigate('/login') },
  //     });
  //     return;
  //   }
  //   if (user.role !== 'jobseeker') {
  //     toast.error('Only job seekers can apply for jobs', {
  //       action: { label: 'Close', onClick: () => {} },
  //     });
  //     return;
  //   }
  //   if (!validateForm()) {
  //     toast.error('Please fix the errors in the form', {
  //       action: { label: 'Close', onClick: () => {} },
  //     });
  //     return;
  //   }
  //   try {
  //     await applyForJob(id, { jobId: id, ...applicationData }, token);
  //     toast.success('Application submitted successfully!', {
  //       action: { label: 'Close', onClick: () => {} },
  //     });
  //     navigate('/applications');
  //   } catch (error) {
  //     const errorMessage = error.response?.data?.message || 'Failed to submit application';
  //     toast.error(errorMessage, {
  //       action: { label: 'Close', onClick: () => {} },
  //     });
  //     console.error('Apply job error:', error);
  //   }
  // };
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
  
  if (!validateForm()) {
    toast.error('Please fix the errors in the form', {
      action: { label: 'Close', onClick: () => {} },
    });
    return;
  }
  
  try {
    const formData = new FormData();
    formData.append('resume', applicationData.resume);
    formData.append('coverLetter', applicationData.coverLetter);

    // Use the correct API endpoint - make sure it matches your backend
    await applyForJob(id, formData, token);
    
    toast.success('Application submitted successfully!', {
      action: { label: 'Close', onClick: () => {} },
    });
    
    // Reset form
    setApplicationData({
      resume: null,
      coverLetter: '',
    });
    
    // Optionally navigate to applications page
    // navigate('/applications');
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to submit application';
    toast.error(errorMessage, {
      action: { label: 'Close', onClick: () => {} },
    });
    console.error('Apply job error:', error);
    
    // If it's an "already applied" error, check if the application exists
    if (errorMessage.includes('already applied')) {
      // Force refresh applications to see if it actually exists
      // You might want to add a function to check application status
    }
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

  const handleReportSubmit = async () => {
    if (!user || !token) {
      toast.warning('Please log in to report this job', {
        action: { label: 'Login', onClick: () => navigate('/login') },
      });
      return;
    }
    if (user.role !== 'jobseeker') {
      toast.error('Only job seekers can report jobs', {
        action: { label: 'Close', onClick: () => {} },
      });
      return;
    }
    if (!reportReason || !reportDescription.trim()) {
      toast.error('Please provide a reason and description for the report', {
        action: { label: 'Close', onClick: () => {} },
      });
      return;
    }
    try {
      await submitReport(
        {
          jobId: id,
          companyId: job.companyId?._id,
          reason: reportReason,
          description: reportDescription,
        },
        token
      );
      toast.success('Report submitted successfully', {
        action: { label: 'Close', onClick: () => {} },
      });
      setReportDialogOpen(false);
      setReportReason('');
      setReportDescription('');
    } catch (error) {
      toast.error('Failed to submit report', {
        description: error.response?.data?.message || 'An error occurred.',
        action: { label: 'Close', onClick: () => {} },
      });
      console.error('Report submit error:', error);
    }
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

  if (!job) {
    return (
      <div className="container py-8 px-4 sm:px-6 lg:px-8 text-center mt-20 mb-20">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Job Not Found</h2>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          The job you're looking for doesn't exist or has been removed.
        </p>
        <Button
          onClick={() => navigate('/jobs')}
          className="mt-4 bg-primary hover:bg-primary/90 text-white"
        >
          Back to Jobs
        </Button>
      </div>
    );
  }

  const companyName = job.companyId?.companyName || 'Unknown';
  const companyLogo = job.companyId?.companyLogoUrl || null;
  const companyInitial = companyName.charAt(0).toUpperCase() || '?';
  const companyIndustry = job.companyId?.industry || 'Technology Company';
  const companySize = job.companyId?.size || 'Not specified';
  const companyWebsite = job.companyId?.website || null;
  const companyDescription = job.companyId?.description || 'No company description available.';
  const companyLocation = job.companyId?.location || 'Not specified';

  const experienceLevelDisplay = Array.isArray(job.experienceLevel)
    ? job.experienceLevel.join(', ')
    : job.experienceLevel || 'Not specified';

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
                  <CardTitle className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white line-clamp-1">{job.title}</CardTitle>
                  <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-1">{companyName}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Posted {formatDistanceToNow(new Date(job.postedAt), { addSuffix: true })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="capitalize border-primary text-primary px-2 py-0.5 text-xs">
                    {job.jobType}
                  </Badge>
                  {job.isFeatured && (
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
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{job.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  <DollarSign className="h-4 w-4 text-primary" />
                  <span>{job.salary ? `₹${job.salary.toLocaleString()} LPA` : 'Not specified'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  <Briefcase className="h-4 w-4 text-primary" />
                  <span className="capitalize">{experienceLevelDisplay}</span>
                </div>
                <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>Apply by {new Date(job.expiresAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white mb-2">Work Mode</h3>
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(job.workMode) && job.workMode.length > 0 ? (
                    job.workMode.map((mode, i) => (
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
                  {Array.isArray(job.industry) && job.industry.length > 0 ? (
                    job.industry.map((industry, i) => (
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
                  {Array.isArray(job.skills) && job.skills.length > 0 ? (
                    job.skills.map((skill, i) => (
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
                    <div>
                      {!applicationData.resume ? (
                        <div
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                              setApplicationData({ ...applicationData, resume: e.dataTransfer.files[0] });
                            }
                          }}
                          className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center transition-colors ${errors.resume ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-300 dark:border-gray-600 hover:border-primary dark:hover:border-primary bg-gray-50 dark:bg-gray-800'}`}
                        >
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            id="resume-upload"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setApplicationData({ ...applicationData, resume: e.target.files[0] });
                              }
                            }}
                          />
                          <label htmlFor="resume-upload" className="flex flex-col items-center justify-center w-full h-full cursor-pointer">
                            <UploadCloud className="w-10 h-10 text-gray-400 dark:text-gray-500 mb-2" />
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Click to upload or drag and drop</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">PDF, DOC, DOCX (Max 5MB)</p>
                          </label>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between p-4 border rounded-lg border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                          <div className="flex items-center space-x-3 overflow-hidden">
                            <UploadCloud className="w-6 h-6 text-primary flex-shrink-0" />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
                              {applicationData.resume.name}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/20"
                            onClick={() => setApplicationData({ ...applicationData, resume: null })}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                      {errors.resume && (
                        <p className="text-red-500 text-xs mt-1">{errors.resume}</p>
                      )}
                    </div>
                    <div>
                      <Textarea
                        placeholder="Cover Letter"
                        value={applicationData.coverLetter}
                        onChange={(e) => setApplicationData({ ...applicationData, coverLetter: e.target.value })}
                        rows={5}
                        className={`rounded-lg border-gray-200 dark:border-gray-700 ${errors.coverLetter ? 'border-red-500' : ''}`}
                      />
                      {errors.coverLetter && (
                        <p className="text-red-500 text-xs mt-1">{errors.coverLetter}</p>
                      )}
                    </div>
                    <Button
                      onClick={handleApply}
                      className="w-full bg-primary hover:bg-primary/90 text-white py-2 rounded-lg shadow-sm text-sm sm:text-base"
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
                      {companyWebsite.replace(/^https?:\/\/(www\.)?/, '')}
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          {user?.role === 'jobseeker' && (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-2 gap-2">
              <Button
                onClick={handleApply}
                size="sm"
                className="min-w-fit bg-primary hover:bg-primary/90 text-white px-3 sm:px-4 py-1 sm:py-2 rounded-lg shadow-sm text-xs sm:text-sm whitespace-nowrap truncate"
              >
                Apply Now
              </Button>
              <Button
                onClick={handleSaveJob}
                size="sm"
                variant={isSaved ? 'secondary' : 'outline'}
                className="min-w-fit border-primary text-primary hover:bg-primary/10 px-3 sm:px-4 py-1 sm:py-2 rounded-lg shadow-sm text-xs sm:text-sm whitespace-nowrap truncate"
                disabled={saveJobMutation.isLoading}
              >
                <Bookmark className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                {isSaved ? 'Saved' : 'Save Job'}
              </Button>
              <Button
                onClick={handleShareJob}
                size="sm"
                variant="outline"
                className="min-w-fit border-primary text-primary hover:bg-primary/10 px-3 sm:px-4 py-1 sm:py-2 rounded-lg shadow-sm text-xs sm:text-sm whitespace-nowrap truncate"
              >
                <Share2 className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                Share
              </Button>
              <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="min-w-fit bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-1 sm:py-2 rounded-lg shadow-sm text-xs sm:text-sm whitespace-nowrap truncate"
                  >
                    <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                    Report Job
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Report Job or Company</DialogTitle>
                    <DialogDescription>
                      Please provide the reason and details for reporting this job or company.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Select onValueChange={setReportReason} value={reportReason}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a reason" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fake_job">Fake Job</SelectItem>
                        <SelectItem value="scam">Scam</SelectItem>
                        <SelectItem value="inappropriate_content">Inappropriate Content</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <Textarea
                      placeholder="Provide details about the issue"
                      value={reportDescription}
                      onChange={(e) => setReportDescription(e.target.value)}
                    />
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setReportDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleReportSubmit} disabled={!reportReason || !reportDescription.trim()}>
                      Submit Report
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>
      </motion.div>
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Similar Jobs</h2>
        {similarJobsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : similarJobs?.jobs?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {similarJobs.jobs.slice(0, 3).map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        ) : (
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
            No similar jobs found.
          </p>
        )}
      </div>
    </div>
  );
};

export default JobDetail;