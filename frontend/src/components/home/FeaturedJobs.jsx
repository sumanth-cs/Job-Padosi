import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';
import { useToast } from '../ui/sonner';
import axios from 'axios';

// JobCard component for individual job display
function JobCard({ job }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">{job.title}</CardTitle>
          <p className="text-sm text-gray-500">{job.companyId.companyName}</p>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">{job.description.slice(0, 100)}...</p>
          <Link to={`/jobs/${job._id}`}>
            <Button variant="outline">View Job</Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Featured jobs section
function FeaturedJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await axios.get('/api/jobs?featured=true');
        setJobs(response.data.jobs);
      } catch (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load featured jobs.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [toast]);

  if (loading) return null;

  return (
    <section className="py-12 px-4 bg-gray-50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto"
      >
        <h2 className="text-3xl font-bold text-primary mb-6">Featured Jobs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.length === 0 ? (
            <p className="text-gray-600">No featured jobs available.</p>
          ) : (
            jobs.map((job) => <JobCard key={job._id} job={job} />)
          )}
        </div>
      </motion.div>
    </section>
  );
}

export default FeaturedJobs;