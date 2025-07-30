import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/sonner';
import { useAuth } from '@/hooks/useAuth';
import { getJobs, approveJob, deleteJob } from '@/api/admin';
import AdminHeader from '@/components/admin/AdminHeader';
import AdminSidebar from '@/components/admin/AdminSidebar';

function JobManagement() {
  const { user, token, loading: authLoading } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;

  useEffect(() => {
    const fetchJobs = async () => {
      if (!user || !token) return;
      try {
        setLoading(true);
        const data = await getJobs(token);
        setJobs(data.jobs || []);
        setRetryCount(0);
        // Polling for real-time updates
        const interval = setInterval(async () => {
          const updatedData = await getJobs(token);
          setJobs(updatedData.jobs || []);
        }, 30000);
        return () => clearInterval(interval);
      } catch (error) {
        if (error.response?.status === 401) {
          toast.error('Session expired. Please log in again.', {
            action: { label: 'Close', onClick: () => {} },
          });
        } else if (retryCount < maxRetries) {
          setTimeout(() => {
            setRetryCount(retryCount + 1);
          }, 2000);
        } else {
          toast.error('Failed to load jobs', {
            description: 'Unable to fetch jobs after multiple attempts.',
            action: { label: 'Retry', onClick: () => setRetryCount(0) },
          });
        }
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading) fetchJobs();
  }, [user, token, authLoading, retryCount]);

  const handleApproveJob = async (jobId, approved) => {
    try {
      const data = await approveJob(jobId, approved, token);
      setJobs(jobs.map((j) => (j._id === jobId ? data.job : j)));
      toast.success(`Job ${approved ? 'approved' : 'rejected'} successfully`, {
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to update job status', {
        description: error.message || 'An error occurred.',
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  const handleDeleteJob = async (jobId) => {
    try {
      await deleteJob(jobId, token);
      setJobs(jobs.filter((j) => j._id !== jobId));
      toast.success('Job deleted successfully', {
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to delete job', {
        description: error.message || 'An error occurred.',
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user || user.role !== 'admin') {
    return <div className="min-h-screen flex items-center justify-center">Unauthorized</div>;
  }

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col">
        <AdminHeader />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-4 md:p-8"
        >
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold text-primary mb-6 font-serif">Job Management</h1>
            <div className="bg-white rounded-lg shadow-lg p-4">
              <Table>
                <TableHeader className="bg-gray-100">
                  <TableRow>
                    <TableHead className="font-medium text-gray-800">Title</TableHead>
                    <TableHead className="font-medium text-gray-800">Company</TableHead>
                    <TableHead className="font-medium text-gray-800">Status</TableHead>
                    <TableHead className="font-medium text-gray-800">Created At</TableHead>
                    <TableHead className="font-medium text-gray-800">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.map((j) => (
                    <motion.tr
                      key={j._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-b border-gray-200 hover:bg-gray-50"
                    >
                      <TableCell className="font-medium">{j.title}</TableCell>
                      <TableCell>{j.companyId?.companyName || 'Unknown'}</TableCell>
                      <TableCell className="capitalize">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            j.approved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {j.approved ? 'Approved' : 'Pending'}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(j.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell className="space-x-2">
                        <Button
                          variant={j.approved ? 'outline' : 'default'}
                          size="sm"
                          onClick={() => handleApproveJob(j._id, !j.approved)}
                          className={j.approved ? 'border-red-500 text-red-500 hover:bg-red-50' : 'bg-blue-600 hover:bg-blue-700'}
                        >
                          {j.approved ? 'Reject' : 'Approve'}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteJob(j._id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
              {jobs.length === 0 && (
                <div className="text-center text-gray-600 mt-4 py-8">No jobs found.</div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default JobManagement;