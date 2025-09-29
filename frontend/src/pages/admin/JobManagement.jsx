import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/hooks/useAuth";
import { getJobs, approveJob, deleteJob } from "@/api/admin";
import AdminSidebar from "@/components/admin/AdminSidebar";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";
import {
  CheckCircle,
  XCircle,
  Trash2,
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import ExportButton from "@/components/admin/ExportButton";

const navLinks = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/admin/users", icon: Users, label: "Users" },
  { to: "/admin/jobs", icon: Briefcase, label: "Jobs" },
  { to: "/admin/applications", icon: FileText, label: "Applications" },
];

function JobManagement() {
  const { user, token, loading: authLoading } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const maxRetries = 3;
  const limit = 50;
  const statusColors = {
    approved:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    pending:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  };

  useEffect(() => {
    const fetchJobs = async () => {
      if (!user || !token) return;
      try {
        setLoading(true);
        const data = await getJobs(token, { page, limit });
        setJobs(data.jobs || []);
        setTotalPages(data.totalPages || 1);
        setRetryCount(0);
      } catch (error) {
        if (error.response?.status === 401) {
          toast.error("Session expired. Please log in again.", {
            action: { label: "Close", onClick: () => {} },
          });
        } else if (retryCount < maxRetries) {
          setTimeout(() => {
            setRetryCount(retryCount + 1);
          }, 2000);
        } else {
          toast.error("Failed to load jobs", {
            description: "Unable to fetch jobs after multiple attempts.",
            action: { label: "Retry", onClick: () => setRetryCount(0) },
          });
        }
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading) fetchJobs();
  }, [user, token, authLoading, page, retryCount]);

  const handleApproveJob = async (jobId, approved) => {
    try {
      const data = await approveJob(jobId, approved, token);
      setJobs(jobs.map((j) => (j._id === jobId ? data.job : j)));
      toast.success(`Job ${approved ? "approved" : "rejected"} successfully`, {
        action: { label: "Close", onClick: () => {} },
      });
    } catch (error) {
      toast.error("Failed to update job status", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    }
  };

  const handleDeleteJob = async () => {
    try {
      await deleteJob(jobToDelete, token);
      setJobs(jobs.filter((j) => j._id !== jobToDelete));
      toast.success("Job deleted successfully", {
        action: { label: "Close", onClick: () => {} },
      });
    } catch (error) {
      toast.error("Failed to delete job", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    } finally {
      setDialogOpen(false);
      setJobToDelete(null);
    }
  };

  const openDeleteDialog = (jobId) => {
    setJobToDelete(jobId);
    setDialogOpen(true);
  };

  const formatDate = (date) => {
    if (!date || isNaN(new Date(date))) {
      return "N/A";
    }
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary text-lg font-medium">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Unauthorized
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <AdminSidebar />
      <div className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto"
        >
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
              Job Management
            </h1>
            <ExportButton />
          </div>
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-x-auto bg-white dark:bg-gray-800">
            <Table>
              <TableHeader className="sticky top-0 bg-gray-50 dark:bg-gray-900">
                <TableRow>
                  <TableHead className="text-gray-900 dark:text-white">
                    Title
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Company
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Status
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Created At
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.map((j) => (
                  <motion.tr
                    key={j._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                  >
                    <TableCell className="text-gray-900 dark:text-white">
                      {j.title}
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white">
                      {j.companyId?.companyName || "Unknown"}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          statusColors[j.approved ? "approved" : "pending"]
                        }`}
                      >
                        {j.approved ? "Approved" : "Pending"}
                      </span>
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">
                      {formatDate(j.createdAt)}
                    </TableCell>
                    <TableCell className="space-x-2">
                      <Button
                        variant={j.approved ? "outline" : "default"}
                        size="sm"
                        onClick={() => handleApproveJob(j._id, !j.approved)}
                        className={
                          j.approved
                            ? "border-red-500 text-red-500 hover:bg-red-50"
                            : "bg-primary hover:bg-primary/90 text-black"
                        }
                      >
                        {j.approved ? (
                          <XCircle className="h-4 w-4 mr-1" />
                        ) : (
                          <CheckCircle className="h-4 w-4 mr-1" />
                        )}
                        {j.approved ? "Reject" : "Approve"}
                      </Button>
                      <ConfirmationDialog
                        open={dialogOpen && jobToDelete === j._id}
                        onOpenChange={(open) => {
                          setDialogOpen(open);
                          if (!open) setJobToDelete(null);
                        }}
                        onConfirm={handleDeleteJob}
                        title="Delete Job"
                        description={`Are you sure you want to delete "${j.title}"? This action cannot be undone.`}
                        triggerButton={
                          <Button
                            variant="destructive"
                            size="sm"
                            className="bg-red-600 hover:bg-red-700 text-white"
                            onClick={() => openDeleteDialog(j._id)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </Button>
                        }
                      />
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
            {jobs.length === 0 && (
              <div className="text-center py-12">
                <Briefcase className="h-12 sm:h-16 w-12 sm:w-16 mx-auto text-gray-400 dark:text-gray-500" />
                <p className="mt-4 text-base sm:text-lg font-medium text-gray-900 dark:text-white">
                  No Jobs Found
                </p>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  There are no jobs to display at the moment.
                </p>
              </div>
            )}
          </div>
          <div className="flex justify-between items-center mt-6">
            <Button
              disabled={page === 1}
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              className="bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
            >
              Previous
            </Button>
            <span className="text-gray-600 dark:text-gray-300">
              Page {page} of {totalPages}
            </span>
            <Button
              disabled={page === totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
            >
              Next
            </Button>
          </div>
        </motion.div>
      </div>
      <AdminMobileNav />
    </div>
  );
}

export default JobManagement;
