import { useState, useEffect, useCallback } from "react";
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
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/hooks/useAuth";
import {
  getApplications,
  updateApplicationStatus,
  deleteApplication,
} from "@/api/applications";
import AdminSidebar from "@/components/admin/AdminSidebar";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Briefcase,
  Trash2,
  LayoutDashboard,
  Users,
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

function Applications() {
  const { user, token, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState(null);
  const limit = 10;

  const statusColors = {
    pending:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    viewed: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    shortlisted:
      "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
    accepted:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  };

  const fetchApplications = useCallback(async () => {
    if (!user || !token) return;
    try {
      setLoading(true);
      const data = await getApplications({ page, limit }, token);
      setApplications(data.applications || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      toast.error("Failed to load applications", {
        description:
          error.message || "An error occurred while fetching applications.",
        action: { label: "Close", onClick: () => {} },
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
      const data = await updateApplicationStatus(
        applicationId,
        { status },
        token
      );
      setApplications(
        applications.map((app) =>
          app._id === applicationId ? data.application : app
        )
      );
      toast.success(`Application status updated to ${status}`, {
        action: { label: "Close", onClick: () => {} },
      });
    } catch (error) {
      toast.error("Failed to update application status", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    }
  };

  const handleDeleteApplication = async () => {
    try {
      await deleteApplication(applicationToDelete, token);
      setApplications(
        applications.filter((app) => app._id !== applicationToDelete)
      );
      toast.success("Application deleted successfully", {
        action: { label: "Close", onClick: () => {} },
      });
    } catch (error) {
      toast.error("Failed to delete application", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    } finally {
      setDialogOpen(false);
      setApplicationToDelete(null);
    }
  };

  const openDeleteDialog = (applicationId) => {
    setApplicationToDelete(applicationId);
    setDialogOpen(true);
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
              Analytics Dashboard
            </h1>
            <ExportButton />
          </div>
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-gray-800">
            <Table>
              <TableHeader className="sticky top-0 bg-gray-50 dark:bg-gray-900">
                <TableRow>
                  <TableHead className="text-gray-900 dark:text-white">
                    Applicant
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Job Title
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Company
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Status
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Applied At
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <motion.tr
                    key={app._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                  >
                    <TableCell className="text-gray-900 dark:text-white">
                      {app.applicantId?.name || "Unknown"}
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white">
                      {app.jobId?.title || "Unknown"}
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white">
                      {app.jobId?.companyId?.companyName || "Unknown"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`capitalize ${statusColors[app.status]}`}
                      >
                        {app.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="flex gap-2">
                      <Select
                        value={app.status}
                        onValueChange={(value) =>
                          handleStatusUpdate(app._id, value)
                        }
                      >
                        <SelectTrigger className="w-[120px] rounded-lg border-gray-400 dark:border-gray-900">
                          <SelectValue placeholder={app.status} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="viewed">Viewed</SelectItem>
                          <SelectItem value="shortlisted">
                            Shortlisted
                          </SelectItem>
                          <SelectItem value="accepted">Accepted</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                      <ConfirmationDialog
                        open={dialogOpen && applicationToDelete === app._id}
                        onOpenChange={(open) => {
                          setDialogOpen(open);
                          if (!open) setApplicationToDelete(null);
                        }}
                        onConfirm={handleDeleteApplication}
                        title="Delete Application"
                        description={`Are you sure you want to delete the application for "${
                          app.jobId?.title || "Unknown"
                        }" by ${
                          app.applicantId?.name || "Unknown"
                        }? This action cannot be undone.`}
                        triggerButton={
                          <Button
                            variant="destructive"
                            size="sm"
                            className="bg-red-600 hover:bg-red-700 text-white"
                            onClick={() => openDeleteDialog(app._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        }
                      />
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
            {applications.length === 0 && (
              <div className="text-center py-12">
                <Briefcase className="h-16 w-16 mx-auto text-gray-400 dark:text-gray-500" />
                <p className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                  No Applications Found
                </p>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  There are no applications to display at the moment.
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

export default Applications;
