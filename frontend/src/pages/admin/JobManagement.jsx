import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Button } from '../../components/ui/button';
import { useToast } from '../../components/ui/sonner';
import { useAuth } from '../../hooks/useAuth';
import { getJobs, approveJob, deleteJob } from '../../api/admin';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminSidebar from '../../components/admin/AdminSidebar';

// Job management page for admins to list, approve, or delete jobs
function JobManagement() {
  const { user, loading: authLoading } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const data = await getJobs();
        setJobs(data.jobs);
      } catch (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load jobs.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [toast]);

  // Handle job approval/rejection
  const handleApproveJob = async (jobId, approved) => {
    try {
      const data = await approveJob(jobId, approved);
      setJobs(jobs.map((j) => (j._id === jobId ? data.job : j)));
      toast({
        title: 'Success',
        description: `Job ${approved ? 'approved' : 'rejected'} successfully.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update job status.',
        variant: 'destructive',
      });
    }
  };

  // Handle job deletion
  const handleDeleteJob = async (jobId) => {
    try {
      await deleteJob(jobId);
      setJobs(jobs.filter((j) => j._id !== jobId));
      toast({
        title: 'Success',
        description: 'Job deleted successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete job.',
        variant: 'destructive',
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
          <div className="max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold text-primary mb-6">Job Management</h1>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.map((j) => (
                  <motion.tr
                    key={j._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <TableCell>{j.title}</TableCell>
                    <TableCell>{j.companyId.companyName}</TableCell>
                    <TableCell className="capitalize">{j.approved ? 'Approved' : 'Pending'}</TableCell>
                    <TableCell>{new Date(j.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="space-x-2">
                      <Button
                        variant={j.approved ? 'outline' : 'default'}
                        size="sm"
                        onClick={() => handleApproveJob(j._id, !j.approved)}
                      >
                        {j.approved ? 'Reject' : 'Approve'}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteJob(j._id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
            {jobs.length === 0 && (
              <div className="text-center text-gray-600 mt-4">No jobs found.</div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default JobManagement;