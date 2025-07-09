import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { toast } from '../components/ui/sonner';
import { getJobById } from '../api/jobs';
import { useAuth } from '../hooks/useAuth';

// Job Detail page with apply button (job seekers only)
function JobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const data = await getJobById(id);
        setJob(data.job);
      } catch (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load job details.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, toast]);

  const handleApply = () => {
    // Placeholder for apply functionality
    toast({
      title: 'Application Submitted',
      description: 'Your application has been sent (feature coming soon).',
    });
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!job) {
    return <div className="min-h-screen flex items-center justify-center">Job not found</div>;
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl mx-auto"
      >
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">
              {job.title}
            </CardTitle>
            <p className="text-gray-600">{job.companyId.companyName}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold">Description</h3>
              <p className="text-gray-600">{job.description}</p>
            </div>
            <div>
              <h3 className="font-semibold">Location</h3>
              <p className="text-gray-600">{job.location}</p>
            </div>
            <div>
              <h3 className="font-semibold">Salary</h3>
              <p className="text-gray-600">${job.salary.toLocaleString()}</p>
            </div>
            <div>
              <h3 className="font-semibold">Job Type</h3>
              <p className="text-gray-600 capitalize">{job.jobType}</p>
            </div>
            <div>
              <h3 className="font-semibold">Experience Level</h3>
              <p className="text-gray-600 capitalize">{job.experienceLevel}</p>
            </div>
            <div>
              <h3 className="font-semibold">Skills</h3>
              <p className="text-gray-600">{job.skills.join(', ')}</p>
            </div>
            <div>
              <h3 className="font-semibold">Posted On</h3>
              <p className="text-gray-600">{new Date(job.postedAt).toLocaleDateString()}</p>
            </div>
            {user && user.role === 'jobseeker' && (
              <Button onClick={handleApply} className="w-full">
                Apply Now
              </Button>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default JobDetail;