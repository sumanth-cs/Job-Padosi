import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import JobCard from '@/components/common/JobCard';
import { useQuery } from '@tanstack/react-query';
import { getFeaturedJobs } from '@/api/jobs';
import { toast } from '@/components/ui/sonner';

const FeaturedJobs = () => {
  const { data: jobs, isLoading } = useQuery({
    queryKey: ['featured-jobs'],
    queryFn: getFeaturedJobs,
    onError: (error) => {
      toast.error('Failed to load featured jobs', {
        description: error.message || 'An error occurred while fetching jobs.',
        action: { label: 'Close', onClick: () => {} },
      });
    },
  });

  // Validate jobs data
  const validJobs = Array.isArray(jobs) ? jobs.filter(job => job && job._id && job.companyId) : [];

  return (
    <section className="py-12 bg-gray-100 dark:bg-gray-800">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Featured Jobs</h2>
            <Button asChild variant="link" className="text-primary dark:text-white">
              <Link to="/jobs">View All Jobs</Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-64 bg-secondary/20 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : validJobs.length === 0 ? (
            <div className="text-center text-muted-foreground">
              No featured jobs available. Check back later!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {validJobs.slice(0, 6).map((job, i) => (
                <JobCard key={job._id} job={job} index={i} />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedJobs;