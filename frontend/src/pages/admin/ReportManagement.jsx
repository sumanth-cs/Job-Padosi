import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import {
  getReports,
  resolveReport,
  blacklistCompany,
  deleteJob,
} from "@/api/admin";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Briefcase,
  AlertCircle,
  CheckCircle,
  XCircle,
  LayoutDashboard,
  Users,
  FileText,
  Trash2,
} from "lucide-react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NavLink } from "react-router-dom";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import ExportButton from "@/components/admin/ExportButton";

const navLinks = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/admin/users", icon: Users, label: "Users" },
  { to: "/admin/jobs", icon: Briefcase, label: "Jobs" },
  { to: "/admin/applications", icon: FileText, label: "Applications" },
  { to: "/admin/reports", icon: AlertCircle, label: "Reports" },
];

function ReportManagement() {
  const { user, token, loading: authLoading } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reportToResolve, setReportToResolve] = useState(null);
  const [reportStatus, setReportStatus] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [blacklistDialogOpen, setBlacklistDialogOpen] = useState(false);
  const [companyToBlacklist, setCompanyToBlacklist] = useState(null);
  const [deleteJobDialogOpen, setDeleteJobDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const limit = 10;

  const statusColors = {
    pending:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    resolved:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    dismissed: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  };

  const fetchReports = useCallback(async () => {
    if (!user || !token) return;
    try {
      setLoading(true);
      const query = { page, limit };
      if (statusFilter !== "all") query.status = statusFilter;
      const data = await getReports(token, query);
      setReports(data.reports || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      toast.error("Failed to load reports", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    } finally {
      setLoading(false);
    }
  }, [user, token, page, statusFilter]);

  useEffect(() => {
    if (!authLoading) fetchReports();
  }, [authLoading, fetchReports]);

  const handleResolveReport = async () => {
    try {
      const data = await resolveReport(
        reportToResolve,
        { status: reportStatus, adminNotes },
        token
      );
      setReports(
        reports.map((r) => (r._id === reportToResolve ? data.report : r))
      );
      toast.success(`Report ${reportStatus} successfully`, {
        action: { label: "Close", onClick: () => {} },
      });
      setDialogOpen(false);
      setReportToResolve(null);
      setReportStatus("");
      setAdminNotes("");
    } catch (error) {
      toast.error("Failed to resolve report", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    }
  };

  const handleBlacklistCompany = async () => {
    try {
      await blacklistCompany(companyToBlacklist, token);
      toast.success("Company blacklisted successfully", {
        action: { label: "Close", onClick: () => {} },
      });
      setBlacklistDialogOpen(false);
      setCompanyToBlacklist(null);
      fetchReports(); // Refresh reports to reflect any changes
    } catch (error) {
      toast.error("Failed to blacklist company", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    }
  };

  const handleDeleteJob = async () => {
    try {
      await deleteJob(jobToDelete, token);
      toast.success("Job deleted successfully", {
        action: { label: "Close", onClick: () => {} },
      });
      setDeleteJobDialogOpen(false);
      setJobToDelete(null);
      fetchReports(); // Refresh reports to reflect any changes
    } catch (error) {
      toast.error("Failed to delete job", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    }
  };

  const openResolveDialog = (reportId) => {
    setReportToResolve(reportId);
    setDialogOpen(true);
  };

  const openBlacklistDialog = (companyId) => {
    setCompanyToBlacklist(companyId);
    setBlacklistDialogOpen(true);
  };

  const openDeleteJobDialog = (jobId) => {
    setJobToDelete(jobId);
    setDeleteJobDialogOpen(true);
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
                Report Management
              </h1>
              <ExportButton />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[180px] rounded-lg border-gray-400 dark:border-gray-900">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="dismissed">Dismissed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 overflow-x-auto mt-6">
            <Table>
              <TableHeader className="sticky top-0 bg-gray-50 dark:bg-gray-900">
                <TableRow>
                  <TableHead className="text-gray-900 dark:text-white">
                    Job
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Company
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Reported By
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Reason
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
                {reports.map((report) => (
                  <motion.tr
                    key={report._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                  >
                    <TableCell className="text-gray-900 dark:text-white">
                      {report.jobId ? report.jobId.title : "N/A"}
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white">
                      {report.companyId ? report.companyId.companyName : "N/A"}
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white">
                      {report.reportedBy ? report.reportedBy.name : "Unknown"}
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white capitalize">
                      {report.reason.replace("_", " ")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`capitalize ${statusColors[report.status]}`}
                      >
                        {report.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="space-x-2">
                      <Dialog
                        open={dialogOpen && reportToResolve === report._id}
                        onOpenChange={(open) => {
                          setDialogOpen(open);
                          if (!open) {
                            setReportToResolve(null);
                            setReportStatus("");
                            setAdminNotes("");
                          }
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="default"
                            size="sm"
                            className="bg-primary hover:bg-primary/90 text-black"
                            onClick={() => openResolveDialog(report._id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Resolve
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Resolve Report</DialogTitle>
                            <DialogDescription>
                              Update the status of the report and add any notes.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Select
                              onValueChange={setReportStatus}
                              value={reportStatus}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="resolved">
                                  Resolved
                                </SelectItem>
                                <SelectItem value="dismissed">
                                  Dismissed
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <Textarea
                              placeholder="Add admin notes"
                              value={adminNotes}
                              onChange={(e) => setAdminNotes(e.target.value)}
                            />
                          </div>
                          <DialogFooter>
                            <Button
                              variant="outline"
                              onClick={() => setDialogOpen(false)}
                            >
                              Cancel
                            </Button>
                            <Button
                              onClick={handleResolveReport}
                              disabled={!reportStatus}
                            >
                              Submit
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      {report.companyId && (
                        <Dialog
                          open={
                            blacklistDialogOpen &&
                            companyToBlacklist === report.companyId._id
                          }
                          onOpenChange={(open) => {
                            setBlacklistDialogOpen(open);
                            if (!open) setCompanyToBlacklist(null);
                          }}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="destructive"
                              size="sm"
                              className="bg-red-600 hover:bg-red-700 text-white"
                              onClick={() =>
                                openBlacklistDialog(report.companyId._id)
                              }
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Blacklist Company
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Blacklist Company</DialogTitle>
                              <DialogDescription>
                                Are you sure you want to blacklist{" "}
                                {report.companyId.companyName}? This will remove
                                all their jobs and prevent future postings.
                              </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                              <Button
                                variant="outline"
                                onClick={() => setBlacklistDialogOpen(false)}
                              >
                                Cancel
                              </Button>
                              <Button onClick={handleBlacklistCompany}>
                                Confirm
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      )}
                      {report.jobId && (
                        <Dialog
                          open={
                            deleteJobDialogOpen &&
                            jobToDelete === report.jobId._id
                          }
                          onOpenChange={(open) => {
                            setDeleteJobDialogOpen(open);
                            if (!open) setJobToDelete(null);
                          }}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="destructive"
                              size="sm"
                              className="bg-red-600 hover:bg-red-700 text-white"
                              onClick={() =>
                                openDeleteJobDialog(report.jobId._id)
                              }
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete Job
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Delete Job</DialogTitle>
                              <DialogDescription>
                                Are you sure you want to delete "
                                {report.jobId.title}"? This action cannot be
                                undone.
                              </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                              <Button
                                variant="outline"
                                onClick={() => setDeleteJobDialogOpen(false)}
                              >
                                Cancel
                              </Button>
                              <Button onClick={handleDeleteJob}>Confirm</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      )}
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
            {reports.length === 0 && (
              <div className="text-center py-12">
                <Briefcase className="h-12 sm:h-16 w-12 sm:w-16 mx-auto text-gray-400 dark:text-gray-500" />
                <p className="mt-4 text-base sm:text-lg font-medium text-gray-900 dark:text-white">
                  No Reports Found
                </p>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  There are no reports to display at the moment.
                </p>
              </div>
            )}
          </Card>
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

export default ReportManagement;
