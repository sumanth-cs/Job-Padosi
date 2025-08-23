// frontend/src/components/employer/JobManagement.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';
import { toast } from '../ui/sonner';
import { useAuth } from '../../hooks/useAuth';
import { getEmployerJobs, deleteJob } from '../../api/jobs';

function JobManagement() {
  const { user, token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await getEmployerJobs(token);
      setJobs(data.jobs || []);
    } catch (error) {
      toast.error('Failed to load jobs', {
        description: error.message || 'An error occurred while fetching jobs.',
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId) => {
    try {
      await deleteJob(jobId, token);
      setJobs(jobs.filter(job => job._id !== jobId));
      // toast.success('Job deleted successfully', {
      //   action: { label: 'Close', onClick: () => {} },
      // });
    } catch (error) {
      // toast.error('Failed to delete job', {
      //   description: error.message || 'An error occurred while deleting the job.',
      //   action: { label: 'Close', onClick: () => {} },
      // });
      console.error('Delete job error:', error);
    }
  };

  useEffect(() => {
    if (user && user.role === 'employer') {
      fetchJobs();
    }
  }, [user]);

  if (loading) {
    return <div className="flex justify-center py-8">Loading...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="container py-8"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">My Job Postings</h2>
        <Button asChild>
          <Link to="/jobs/post">Post New Job</Link>
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Salary</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.map((job) => (
              <motion.tr
                key={job._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <TableCell className="font-medium">{job.title}</TableCell>
                <TableCell>{job.location}</TableCell>
                <TableCell className="capitalize">{job.jobType}</TableCell>
                <TableCell>${job.salary.toLocaleString()}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    job.approved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {job.approved ? 'Approved' : 'Pending'}
                  </span>
                </TableCell>
                <TableCell className="flex gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/jobs/edit/${job._id}`}>Edit</Link>
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(job._id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </div>

      {jobs.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          You haven't posted any jobs yet.
        </div>
      )}
    </motion.div>
  );
}

export default JobManagement;