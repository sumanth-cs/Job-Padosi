// frontend/src/components/employer/AnalyticsDashboard.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import { toast } from "../ui/sonner";
import { useAuth } from "../../hooks/useAuth";
import { apiRequest } from "../../utils/apiHelpers";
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

// Register ChartJS components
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

function AnalyticsDashboard() {
  const { user, token, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    jobsPosted: 0,
    activeJobs: 0,
    pendingApprovals: 0,
    applicationsReceived: 0,
    applicationTrends: [],
  });
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
  });
  const [chartType, setChartType] = useState("line");
  const [metric, setMetric] = useState("applications");
  const [modal, setModal] = useState({ isOpen: false, type: "", data: [] });

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!token || !user || user.role !== "employer") {
        toast.error("Unauthorized access");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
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
        console.error("Analytics fetch error:", {
          message: error.message,
          response: error.response?.data,
        });
        toast.error("Failed to load analytics", {
          description:
            error.message || "An error occurred while fetching analytics.",
        });
        setStats({
          jobsPosted: 0,
          activeJobs: 0,
          pendingApprovals: 0,
          applicationsReceived: 0,
          applicationTrends: [],
        });
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading) fetchAnalytics();
  }, [user, token, authLoading, dateRange]);

  const fetchJobs = async (type) => {
    try {
      const response = await apiRequest({
        method: "GET",
        url: "jobs/employer/jobs",
        headers: { Authorization: `Bearer ${token}` },
      });
      let filteredJobs = response.jobs || [];
      if (type === "active") {
        filteredJobs = filteredJobs.filter(
          (job) => job.approved && new Date(job.expiresAt) > new Date()
        );
      } else if (type === "pending") {
        filteredJobs = filteredJobs.filter((job) => !job.approved);
      } else if (type === "posted") {
        // All jobs
      }
      return filteredJobs;
    } catch (error) {
      toast.error("Failed to load jobs", {
        description: error.message || "An error occurred while fetching jobs.",
      });
      return [];
    }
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
      const jobs = await fetchJobs(type);
      setModal({ isOpen: true, type, data: jobs });
    }
  };

  if (authLoading || loading) {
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
    labels:
      stats.applicationTrends.length > 0
        ? stats.applicationTrends.map((trend) => trend._id || "")
        : [],
    datasets: [
      {
        label:
          metric === "applications"
            ? "Applications Received"
            : "Views (Placeholder)",
        data:
          stats.applicationTrends.length > 0
            ? stats.applicationTrends.map((trend) =>
                metric === "applications" ? trend.count || 0 : 0
              )
            : [],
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
        text: metric === "applications" ? "Application Trends" : "View Trends",
      },
      tooltip: { mode: "index", intersect: false },
    },
    scales: {
      x: { title: { display: true, text: "Date" } },
      y: {
        title: {
          display: true,
          text: metric === "applications" ? "Applications" : "Views",
        },
        beginAtZero: true,
      },
    },
  };

  const ChartComponent = chartType === "line" ? Line : Bar;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold text-primary">
            Employer Analytics
          </h1>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                name="startDate"
                type="date"
                value={dateRange.startDate}
                onChange={handleDateChange}
                max={
                  dateRange.endDate || new Date().toISOString().split("T")[0]
                }
                className="w-full"
              />
            </div>
            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                name="endDate"
                type="date"
                value={dateRange.endDate}
                onChange={handleDateChange}
                min={dateRange.startDate}
                max={new Date().toISOString().split("T")[0]}
                className="w-full"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setDateRange(getDefaultDateRange())}
              className="mt-6 sm:mt-0 sm:self-end"
            >
              Reset Dates
            </Button>
            <Button
              variant="secondary"
              onClick={exportToCSV}
              disabled={stats.applicationTrends.length === 0}
              className="mt-6 sm:mt-0 sm:self-end"
            >
              Export to CSV
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card
            className="shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
            onClick={() => handleCardClick("posted")}
          >
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                Jobs Posted
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">
                {stats.jobsPosted}
              </p>
            </CardContent>
          </Card>
          <Card
            className="shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
            onClick={() => handleCardClick("active")}
          >
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                Active Jobs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">
                {stats.activeJobs}
              </p>
            </CardContent>
          </Card>
          <Card
            className="shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
            onClick={() => handleCardClick("pending")}
          >
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                Pending Approvals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">
                {stats.pendingApprovals}
              </p>
            </CardContent>
          </Card>
          <Card
            className="shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
            onClick={() => handleCardClick("applications")}
          >
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                Applications Received
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">
                {stats.applicationsReceived}
              </p>
            </CardContent>
          </Card>
        </div>
        <Card className="shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">
              Chart Options
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div>
                <Label htmlFor="chartType">Chart Type</Label>
                <Select onValueChange={setChartType} value={chartType}>
                  <SelectTrigger id="chartType">
                    <SelectValue placeholder="Select chart type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="line">Line</SelectItem>
                    <SelectItem value="bar">Bar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="metric">Metric</Label>
                <Select onValueChange={setMetric} value={metric}>
                  <SelectTrigger id="metric">
                    <SelectValue placeholder="Select metric" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="applications">Applications</SelectItem>
                    <SelectItem value="views" disabled>
                      Views (Coming Soon)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
        {stats.applicationTrends.length > 0 ? (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">
                {metric === "applications"
                  ? "Application Trends"
                  : "View Trends"}
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[400px]">
              <ChartComponent data={chartData} options={chartOptions} />
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">
                {metric === "applications"
                  ? "Application Trends"
                  : "View Trends"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                No {metric === "applications" ? "application" : "view"} data
                available for the selected date range.
              </p>
            </CardContent>
          </Card>
        )}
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
            <>
              <p className="text-muted-foreground text-center">
                No jobs found.
              </p>
              <p className="text-no-jobs text-muted-foreground">
                No jobs found for this metric.
              </p>
            </>
          )}
        </Modal>
      </motion.div>
    </div>
  );
}

export default AnalyticsDashboard;