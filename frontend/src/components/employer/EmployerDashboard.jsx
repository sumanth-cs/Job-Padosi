import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Badge } from "../ui/badge";
import { toast } from "../ui/sonner";
import { useAuth } from "../../hooks/useAuth";
import { apiRequest } from "../../utils/apiHelpers";
import { getEmployerJobs, deleteJob } from "../../api/jobs";
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import Modal from "./Modal";
import {
  Eye,
  Edit,
  Trash2,
  Plus,
  Calendar,
  MapPin,
  IndianRupee,
  Users,
  FileText,
  BarChart3,
  Briefcase,
  MoreHorizontal,
  Download,
  RefreshCw
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function EmployerDashboard() {
  const { user, token, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("analytics");
  const [stats, setStats] = useState({
    jobsPosted: 0,
    activeJobs: 0,
    pendingApprovals: 0,
    applicationsReceived: 0,
    applicationTrends: [],
  });
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
  });
  const [chartType, setChartType] = useState("line");
  const [metric, setMetric] = useState("applications");
  const [modal, setModal] = useState({ isOpen: false, type: "", data: [] });

  useEffect(() => {
    if (user && user.role === "employer" && token) {
      fetchAnalytics();
      fetchJobsData();
    }
  }, [user, token, dateRange]);

  const fetchAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const query = {};
      if (dateRange.startDate && dateRange.endDate) {
        query.startDate = dateRange.startDate;
        query.endDate = dateRange.endDate;
      }
      const response = await apiRequest({
        method: "GET",
        url: `employer/analytics?${new URLSearchParams(query).toString()}`,
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats({
        jobsPosted: response?.jobsPosted || 0,
        activeJobs: response?.activeJobs || 0,
        pendingApprovals: response?.pendingApprovals || 0,
        applicationsReceived: response?.applicationsReceived || 0,
        applicationTrends: Array.isArray(response?.applicationTrends)
          ? response.applicationTrends
          : [],
      });
    } catch (error) {
      console.error("Analytics fetch error:", error);
      toast.error("Failed to load analytics");
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const fetchJobsData = async () => {
    try {
      setJobsLoading(true);
      const data = await getEmployerJobs(token);
      setJobs(data.jobs || []);
    } catch (error) {
      toast.error("Failed to load jobs");
    } finally {
      setJobsLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) {
      return;
    }
    try {
      await deleteJob(jobId, token);
      setJobs(jobs.filter(job => job._id !== jobId));
      toast.success('Job deleted successfully');
      fetchAnalytics();
    } catch (error) {
      toast.error('Failed to delete job');
    }
  };

  const getStatusBadge = (job) => {
    if (!job.approved) {
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 text-xs">Pending</Badge>;
    }
    const now = new Date();
    const expiresAt = new Date(job.expiresAt);
    if (expiresAt < now) {
      return <Badge variant="secondary" className="bg-gray-100 text-gray-800 text-xs">Expired</Badge>;
    }
    return <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">Active</Badge>;
  };

  const formatSalary = (salary) => {
    return salary ? `${(salary).toFixed(1)} LPA` : "Not Disclosed";
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange((prev) => ({ ...prev, [name]: value }));
  };

  const getDefaultDateRange = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    return {
      startDate: start.toISOString().split("T")[0],
      endDate: end.toISOString().split("T")[0],
    };
  };

  useEffect(() => {
    if (!dateRange.startDate && !dateRange.endDate) {
      setDateRange(getDefaultDateRange());
    }
  }, []);

  const exportToCSV = () => {
    const headers = ["Date,Applications"];
    const rows = stats.applicationTrends.map(
      (trend) => `${trend._id},${trend.count}`
    );
    const csvContent = [headers, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `analytics_${metric}_${dateRange.startDate}_to_${dateRange.endDate}.csv`
    );
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported successfully");
  };

  const handleCardClick = async (type) => {
    if (type === "applications") {
      navigate("/applications");
    } else {
      setModal({ isOpen: true, type, data: jobs });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "employer") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Unauthorized
      </div>
    );
  }

  const chartData = {
    labels: stats.applicationTrends.map((trend) => trend._id || ""),
    datasets: [
      {
        label: "Applications Received",
        data: stats.applicationTrends.map((trend) => trend.count || 0),
        borderColor: "#3B82F6",
        backgroundColor: "rgba(59, 130, 246, 0.2)",
        fill: chartType === "line",
        tension: chartType === "line" ? 0.4 : 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: "top" },
      title: {
        display: true,
        text: "Application Trends",
      },
      tooltip: { mode: "index", intersect: false },
    },
    scales: {
      x: { title: { display: true, text: "Date" } },
      y: {
        title: { display: true, text: "Applications" },
        beginAtZero: true,
      },
    },
  };

  const ChartComponent = chartType === "line" ? Line : Bar;

  return (
    <div className="min-h-screen bg-background py-4 md:py-8 px-3 sm:px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 md:mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-primary">
              Employer Dashboard
            </h1>
            <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mt-1 md:mt-2">
              Manage your jobs and track performance analytics
            </p>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Button asChild className="bg-primary hover:bg-primary/90 w-full md:w-auto">
              <Link to="/post-job" className="flex items-center gap-2 justify-center">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Post New Job</span>
                <span className="sm:hidden">New Job</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              onClick={fetchJobsData}
              className="flex items-center gap-2 text-sm"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh Jobs
            </Button>
          </div>
        </div>
        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6 md:mb-8">
          <button
            className={`px-3 py-2 md:px-4 md:py-2 font-medium flex items-center gap-2 text-sm md:text-base ${
              activeTab === "analytics"
                ? "text-primary border-b-2 border-primary"
                : "text-gray-600 dark:text-gray-400"
            }`}
            onClick={() => setActiveTab("analytics")}
          >
            <BarChart3 className="h-4 w-4" />
            Analytics
          </button>
          <button
            className={`px-3 py-2 md:px-4 md:py-2 font-medium flex items-center gap-2 text-sm md:text-base ${
              activeTab === "jobs"
                ? "text-primary border-b-2 border-primary"
                : "text-gray-600 dark:text-gray-400"
            }`}
            onClick={() => setActiveTab("jobs")}
          >
            <Briefcase className="h-4 w-4" />
            Jobs ({jobs.length})
          </button>
        </div>
        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <>
            <div className="flex flex-col gap-4 mb-6 md:mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate" className="text-sm">Start Date</Label>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={dateRange.startDate}
                    onChange={handleDateChange}
                    max={dateRange.endDate || new Date().toISOString().split("T")[0]}
                    className="w-full text-sm"
                  />
                </div>
                <div>
                  <Label htmlFor="endDate" className="text-sm">End Date</Label>
                  <Input
                    id="endDate"
                    name="endDate"
                    type="date"
                    value={dateRange.endDate}
                    onChange={handleDateChange}
                    min={dateRange.startDate}
                    max={new Date().toISOString().split("T")[0]}
                    className="w-full text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  variant="outline"
                  onClick={() => setDateRange(getDefaultDateRange())}
                  className="flex items-center gap-2 text-sm"
                >
                  <RefreshCw className="h-4 w-4" />
                  Reset Dates
                </Button>
                <Button
                  variant="secondary"
                  onClick={exportToCSV}
                  disabled={stats.applicationTrends.length === 0}
                  className="flex items-center gap-2 text-sm"
                >
                  <Download className="h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </div>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
              {[
                { label: "Jobs Posted", value: stats.jobsPosted, type: "posted" },
                { label: "Active Jobs", value: stats.activeJobs, type: "active" },
                { label: "Pending", value: stats.pendingApprovals, type: "pending" },
                { label: "Applications", value: stats.applicationsReceived, type: "applications" },
              ].map((stat, index) => (
                <Card
                  key={index}
                  className="shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => handleCardClick(stat.type)}
                >
                  <CardHeader className="pb-2 p-4">
                    <CardTitle className="text-xs md:text-sm font-medium">
                      {stat.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <p className="text-xl md:text-2xl lg:text-3xl font-bold text-primary">
                      {stat.value}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
            {/* Chart Options */}
            <Card className="shadow-lg mb-4 md:mb-6">
              <CardHeader className="p-4 md:p-6">
                <CardTitle className="text-lg md:text-xl font-semibold">
                  Chart Options
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 md:p-6 pt-0">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <Label htmlFor="chartType" className="text-sm">Chart Type</Label>
                    <Select onValueChange={setChartType} value={chartType}>
                      <SelectTrigger id="chartType" className="text-sm">
                        <SelectValue placeholder="Select chart type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="line">Line</SelectItem>
                        <SelectItem value="bar">Bar</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
            {/* Chart */}
            {stats.applicationTrends.length > 0 ? (
              <Card className="shadow-lg">
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="text-lg md:text-xl font-semibold">
                    Application Trends
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 md:p-6 pt-0 h-[300px] md:h-[400px]">
                  <ChartComponent data={chartData} options={chartOptions} />
                </CardContent>
              </Card>
            ) : (
              <Card className="shadow-lg">
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="text-lg md:text-xl font-semibold">
                    Application Trends
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 md:p-6 pt-0">
                  <p className="text-muted-foreground text-center py-8">
                    No application data available for the selected date range.
                  </p>
                </CardContent>
              </Card>
            )}
          </>
        )}
        {/* Jobs Tab */}
        {activeTab === "jobs" && (
          <>
            {jobs.length === 0 ? (
              <Card className="text-center py-8 md:py-12">
                <CardContent className="p-4 md:p-6">
                  <FileText className="h-12 w-12 md:h-16 md:w-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No jobs posted yet
                  </h3>
                  <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mb-4">
                    Start by posting your first job to attract talented candidates
                  </p>
                  <Button asChild className="w-full sm:w-auto">
                    <Link to="/post-job">Post Your First Job</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden mb-6 md:mb-8">
                  {/* Desktop Table */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader className="bg-gray-50 dark:bg-gray-800">
                        <TableRow>
                          <TableHead className="font-semibold text-gray-900 dark:text-white">Job Title</TableHead>
                          <TableHead className="font-semibold text-gray-900 dark:text-white">Location</TableHead>
                          <TableHead className="font-semibold text-gray-900 dark:text-white">Salary</TableHead>
                          <TableHead className="font-semibold text-gray-900 dark:text-white">Applications</TableHead>
                          <TableHead className="font-semibold text-gray-900 dark:text-white">Posted Date</TableHead>
                          <TableHead className="font-semibold text-gray-900 dark:text-white">Status</TableHead>
                          <TableHead className="font-semibold text-gray-900 dark:text-white text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {jobs.map((job) => (
                          <motion.tr
                            key={job._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                            className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                          >
                            <TableCell>
                              <div>
                                <div className="font-medium text-gray-900 dark:text-white">
                                  {job.title}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                                  {job.jobType} • {job.workMode?.join(', ')}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                                <MapPin className="h-4 w-4" />
                                {job.location}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 font-medium">
                                <IndianRupee className="h-4 w-4" />
                                {formatSalary(job.salary)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                                <Users className="h-4 w-4" />
                                {job.applicationCount || 0}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                                <Calendar className="h-4 w-4" />
                                {formatDate(job.postedAt)}
                              </div>
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(job)}
                            </TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  asChild
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  title="View Job"
                                >
                                  <Link to={`/jobs/${job._id}`}>
                                    <Eye className="h-4 w-4" />
                                  </Link>
                                </Button>
                                <Button
                                  asChild
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  title="Edit Job"
                                >
                                  <Link to={`/jobs/edit/${job._id}`}>
                                    <Edit className="h-4 w-4" />
                                  </Link>
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleDeleteJob(job._id)}
                                  title="Delete Job"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </motion.tr>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  {/* Mobile Cards */}
                  <div className="md:hidden">
                    {jobs.map((job) => (
                      <motion.div
                        key={job._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-b border-gray-100 dark:border-gray-800 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900 dark:text-white text-base">
                              {job.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                              {job.jobType} • {job.workMode?.join(', ')}
                            </p>
                          </div>
                          <div className="ml-2">
                            {getStatusBadge(job)}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                            <MapPin className="h-3 w-3" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm font-medium">
                            <IndianRupee className="h-3 w-3" />
                            <span>{formatSalary(job.salary)}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                            <Users className="h-3 w-3" />
                            <span>{job.applicationCount || 0} applications</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(job.postedAt)}</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="flex gap-2">
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="h-7 px-2 text-xs"
                            >
                              <Link to={`/jobs/${job._id}`}>
                                <Eye className="h-3 w-3 mr-1" />
                                View
                              </Link>
                            </Button>
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="h-7 px-2 text-xs"
                            >
                              <Link to={`/jobs/edit/${job._id}`}>
                                <Edit className="h-3 w-3 mr-1" />
                                Edit
                              </Link>
                            </Button>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => handleDeleteJob(job._id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete Job
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
                {/* Stats Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {[
                    { label: "Total Jobs", value: jobs.length, color: "" },
                    { label: "Active Jobs", value: jobs.filter(job => job.approved && new Date(job.expiresAt) > new Date()).length, color: "text-green-600" },
                    { label: "Pending", value: jobs.filter(job => !job.approved).length, color: "text-yellow-600" },
                    { label: "Expired", value: jobs.filter(job => new Date(job.expiresAt) < new Date()).length, color: "text-gray-600" },
                  ].map((stat, index) => (
                    <Card key={index} className="col-span-1">
                      <CardHeader className="pb-2 p-4">
                        <CardTitle className="text-xs md:text-sm font-medium">
                          {stat.label}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 pt-0">
                        <div className={`text-xl md:text-2xl font-bold ${stat.color}`}>
                          {stat.value}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </>
        )}
        {/* Modal */}
        <Modal
          isOpen={modal.isOpen}
          onClose={() => setModal({ isOpen: false, type: "", data: [] })}
          title={
            modal.type === "posted"
              ? "Jobs Posted"
              : modal.type === "active"
              ? "Active Jobs"
              : "Pending Approvals"
          }
        >
          {modal.data.length > 0 ? (
            <ul className="space-y-2">
              {modal.data.map((job) => (
                <li key={job._id} className="border-b py-2">
                  <div className="font-semibold">{job.title}</div>
                  <div className="text-sm text-muted-foreground">
                    {job.location} | {job.jobType} | Posted:{" "}
                    {new Date(job.postedAt).toLocaleDateString()}
                    {modal.type === "pending" && (
                      <span> | Status: Pending Approval</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-center">
              No jobs found.
            </p>
          )}
        </Modal>
      </motion.div>
    </div>
  );
}

export default EmployerDashboard;