import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Users, Globe } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { toast } from '@/components/ui/sonner';
import { useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { apiRequest } from '@/utils/apiHelpers';

const CompanyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['company', id],
    queryFn: () => apiRequest({
      method: 'GET',
      url: `companies/${id}`,
    }),
    retry: false,
  });

  useEffect(() => {
    if (error) {
      toast.error(error.message || 'Failed to load company details');
    }
  }, [error]);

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

  if (!data || !data.company) {
    return (
      <div className="container py-8 px-4 sm:px-6 lg:px-8 text-center mt-20 mb-20">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white ">Company Not Found</h2>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          The company you're looking for doesn't exist or has been removed.
        </p>
        <Button
          onClick={() => navigate('/companies')}
          className="mt-4 bg-primary hover:bg-primary/90 text-white"
        >
          Back to Companies
        </Button>
      </div>
    );
  }

  const { company, jobs } = data;
  const companyName = company.companyName || 'Unknown';
  const companyLogo = company.companyLogoUrl || null;
  const companyInitial = companyName.charAt(0).toUpperCase() || '?';
  const companyIndustry = company.industry || 'Not specified';
  const companySize = company.size || 'Not specified';
  const companyWebsite = company.website || null;
  const companyDescription = company.description || 'No company description available.';
  const companySocialLinks = company.socialLinks || {};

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
                  <CardTitle className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{companyName}</CardTitle>
                  <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-1">{companyIndustry}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white mb-2">About the Company</h3>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{companyDescription}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  <Users className="h-4 w-4 text-primary" />
                  <span>{companySize}</span>
                </div>
                {companyWebsite && (
                  <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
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
                {Object.entries(companySocialLinks).map(([key, value]) => (
                  value && (
                    <div key={key} className="flex items-center gap-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                      <Globe className="h-4 w-4 text-primary" />
                      <a
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline truncate"
                      >
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </a>
                    </div>
                  )
                ))}
              </div>
              <div>
                <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white mb-2">Company Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {company.tags?.length > 0 ? (
                    company.tags.map((tag, i) => (
                      <Badge
                        key={i}
                        variant="secondary"
                        className="bg-primary/10 text-primary px-2 py-0.5 text-xs capitalize"
                      >
                        {tag}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-gray-600 dark:text-gray-300">No tags specified</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Open Positions</h2>
            {jobs?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {jobs.map((job) => (
                  <Card
                    key={job._id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 cursor-pointer"
                    onClick={() => navigate(`/jobs/${job._id}`)}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-base font-semibold text-gray-900 dark:text-white">{job.title}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{companyName}</p>
                        </div>
                        <Badge variant="outline" className="capitalize border-primary text-primary px-2 py-0.5 text-xs">
                          {job.jobType}
                        </Badge>
                      </div>
                      <div className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-primary" />
                          <span>{job.location}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span>{job.salary ? `₹${job.salary.toLocaleString()} LPA` : 'Not specified'}</span>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {job.skills.slice(0, 3).map((skill, i) => (
                            <Badge key={i} variant="secondary" className="bg-primary/10 text-primary px-2 py-0.5 text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          Posted {formatDistanceToNow(new Date(job.postedAt), { addSuffix: true })}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
                No open positions available at this time.
              </p>
            )}
          </div>
        </div>
        <div className="space-y-6">
          <Card className="border border-gray-200 dark:border-gray-700 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 bg-gradient-to-b from-white to-gray-50 dark:from-gray-800 dark:to-gray-900">
            <CardHeader className="p-6">
              <CardTitle className="text-base sm:text-lg text-gray-900 dark:text-white">Company Snapshot</CardTitle>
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
              <div className="space-y-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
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
        </div>
      </motion.div>
    </div>
  );
};

export default CompanyDetail;