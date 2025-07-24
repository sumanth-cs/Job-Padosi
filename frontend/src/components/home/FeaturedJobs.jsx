// frontend/src/components/home/FeaturedJobs.jsx
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import JobCard from '@/components/common/JobCard';
import { useQuery } from '@tanstack/react-query';
import { getFeaturedJobs } from '@/api/jobs';

const FeaturedJobs = () => {
  const { data: jobs, isLoading } = useQuery({
    queryKey: ['featured-jobs'],
    queryFn: getFeaturedJobs,
  });

  return (
    <section className="py-12 bg-secondary/10">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Featured Jobs</h2>
            <Button asChild variant="link" className="text-primary">
              <Link to="/jobs">View All Jobs</Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-64 bg-secondary/20 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs?.slice(0, 6).map((job, i) => (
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