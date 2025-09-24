// frontend/src/components/home/LatestJobs.jsx
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, DollarSign, Calendar } from 'lucide-react';
import { searchJobs } from '@/api/jobs';
import { toast } from '@/components/ui/sonner';
import { formatDistanceToNow } from 'date-fns';

const LatestJobs = () => {
  const { data: jobsData, isLoading, error } = useQuery({
    queryKey: ['latestJobs'],
    queryFn: () => searchJobs({ limit: 6, sortBy: 'postedAt', sortOrder: 'desc' }),
    onError: (error) => {
      toast.error('Failed to load latest jobs', {
        description: error.message || 'An error occurred while fetching jobs.',
        action: { label: 'Close', onClick: () => {} },
      });
    },
  });

  const jobs = jobsData?.jobs || [];

  if (error) {
    return null; // Don't show anything if there's an error
  }

  return (
    <section className="py-8 sm:py-12 bg-secondary/10">
      <div className="container px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-0">
              Latest Job Opportunities
            </h2>
            <Button asChild variant="link" className="text-primary dark:text-white">
              <Link to="/jobs">View All Jobs</Link>
            </Button>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
                  <CardContent className="p-4 sm:p-6">
                    <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse mb-4" />
                    <div className="h-4 w-1/2 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse mb-2" />
                    <div className="h-4 w-2/3 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse mb-2" />
                    <div className="h-4 w-1/3 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center text-gray-600 dark:text-gray-300">
              No jobs available. Check back later!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {jobs.map((job) => (
                <Link to={`/jobs/${job._id}`} key={job._id}>
                  <Card className="border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-shadow duration-300 bg-white dark:bg-gray-800 cursor-pointer h-full">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg sm:text-xl font-bold text-primary dark:text-white line-clamp-1">
                        {job.title}
                      </CardTitle>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{job.companyId?.companyName || 'Unknown Company'}</p>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6 pt-0">
                      <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span>{job.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4" />
                          <span>{job.salary ? `₹${job.salary.toLocaleString()} LPA` : 'Not specified'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4" />
                          <span className="capitalize">{job.jobType}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDistanceToNow(new Date(job.postedAt), { addSuffix: true })}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default LatestJobs;