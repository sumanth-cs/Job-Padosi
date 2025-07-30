import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/sonner';
import { useAuth } from '@/hooks/useAuth';
import { getApplications, updateApplicationStatus, deleteApplication } from '@/api/applications';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

function Applications() {
  const { user, token, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const fetchApplications = useCallback(async () => {
    if (!user || !token) return;
    try {
      setLoading(true);
      const data = await getApplications({ page, limit }, token);
      setApplications(data.applications || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      toast.error('Failed to load applications', {
        description: error.message || 'An error occurred while fetching applications.',
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setLoading(false);
    }
  }, [user, token, page]);

  useEffect(() => {
    if (!authLoading) fetchApplications();
  }, [authLoading, fetchApplications]);

  const handleStatusUpdate = async (applicationId, status) => {
    try {
      const data = await updateApplicationStatus(applicationId, { status }, token);
      setApplications(applications.map((app) => (app._id === applicationId ? data.application : app)));
      toast.success(`Application status updated to ${status}`, {
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to update application status', {
        description: error.message || 'An error occurred.',
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  const handleDeleteApplication = async (applicationId) => {
    try {
      await deleteApplication(applicationId, token);
      setApplications(applications.filter((app) => app._id !== applicationId));
      toast.success('Application deleted successfully', {
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to delete application', {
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-4 md:p-8"
        >
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold text-primary mb-6">Application Management</h1>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Job Title</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Applied At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <motion.tr
                    key={app._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <TableCell>{app.applicantId?.name || 'Unknown'}</TableCell>
                    <TableCell>{app.jobId?.title || 'Unknown'}</TableCell>
                    <TableCell>{app.jobId?.companyId?.companyName || 'Unknown'}</TableCell>
                    <TableCell className="capitalize">
                      <Select
                        value={app.status}
                        onValueChange={(value) => handleStatusUpdate(app._id, value)}
                      >
                        <SelectTrigger className="w-[120px]">
                          <SelectValue placeholder={app.status} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="viewed">Viewed</SelectItem>
                          <SelectItem value="shortlisted">Shortlisted</SelectItem>
                          <SelectItem value="accepted">Accepted</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>{new Date(app.appliedAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteApplication(app._id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
            {applications.length === 0 && (
              <div className="text-center text-gray-600 mt-4">No applications found.</div>
            )}
            <div className="flex justify-between mt-4">
              <Button
                disabled={page === 1}
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              >
                Previous
              </Button>
              <span>
                Page {page} of {totalPages}
              </span>
              <Button
                disabled={page === totalPages}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Applications;