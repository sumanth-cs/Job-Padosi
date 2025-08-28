import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, NavLink } from "react-router-dom";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { useAuth } from "@/hooks/useAuth";
import { getAnalytics, getApplications } from "@/api/admin";
import { toast } from "@/components/ui/sonner";
import { Briefcase, LayoutDashboard, Users, FileText, AlertCircle } from "lucide-react";

const navLinks = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/admin/users", icon: Users, label: "Users" },
  { to: "/admin/jobs", icon: Briefcase, label: "Jobs" },
  { to: "/admin/applications", icon: FileText, label: "Applications" },
  { to: "/admin/reports", icon: AlertCircle, label: "Reports" },
];

const AdminDashboard = () => {
  const { user, token, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    users: 0,
    jobs: 0,
    applications: 0,
    companies: 0,
    updatedAt: new Date().toISOString(),
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorCount, setErrorCount] = useState(0);
  const MAX_RETRIES = 3;

  const fetchDashboardData = useCallback(async () => {
    if (!user || !token) {
      console.warn("No user or token available, skipping fetch");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      // Fetch analytics data
      const analyticsData = await getAnalytics(token);
      //console.log("Fetched analytics data:", analyticsData);
      setStats(analyticsData);
      // Fetch applications data separately
      try {
        const applicationsData = await getApplications(
          { page: 1, limit: 4 },
          token
        );
        //console.log("Fetched applications data:", applicationsData);
        const activities = (applicationsData?.applications || []).map(
          (app, index) => ({
            id: index + 1,
            action: `Application submitted for ${
              app.jobId?.title || "Unknown Job"
            } by ${app.applicantId?.name || "Unknown User"}`, 
            time: new Date(app.appliedAt).toLocaleString(),
          })
        );
        setRecentActivities(activities);
      } catch (appError) {
        console.error("Error fetching applications:", {
          message: appError.message,
          response: appError.response?.data,
        });
        setRecentActivities([]); // Ensure recentActivities is empty if fetch fails
      }
    } catch (error) {
      console.error("Failed to load dashboard data:", {
        message: error.message,
        response: error.response?.data,
      });
      toast.error("Failed to load dashboard data", {
        description:
          error.response?.data?.message ||
          error.message ||
          "An error occurred while fetching data.",
        action: { label: "Close", onClick: () => {} },
      });
      setErrorCount((prev) => prev + 1);
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    if (!authLoading) {
      fetchDashboardData();
      const interval = setInterval(fetchDashboardData, 60000);
      return () => clearInterval(interval);
    }
  }, [authLoading, fetchDashboardData]);

  if (authLoading || (loading && errorCount === 0)) {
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
      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto space-y-6"
        >
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
            Admin Dashboard
          </h1>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <StatCard
              title="Total Users"
              value={stats.users}
              link="/admin/users"
            />
            <StatCard
              title="Active Jobs"
              value={stats.jobs}
              link="/admin/jobs"
            />
            <StatCard
              title="Applications"
              value={stats.applications}
              link="/admin/applications"
            />
            <StatCard
              title="Companies"
              value={stats.companies}
              link="/admin/companies"
            />
          </div>
          <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
            <CardContent className="p-4 sm:p-6">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Last updated: {new Date(stats.updatedAt).toLocaleString()}
              </p>
            </CardContent>
          </Card>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="lg:col-span-2">
              <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
                <CardHeader>
                  <CardTitle className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                    Recent Activities
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-4">
                    {recentActivities.length > 0 ? (
                      recentActivities.map((activity) => (
                        <motion.div
                          key={activity.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3 }}
                          className="flex items-center gap-4 p-2 hover:bg-gray-50 dark:hover:bg-gray-900 rounded"
                        >
                          <div className="h-2 w-2 rounded-full bg-primary" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {activity.action}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-300">
                              {activity.time}
                            </p>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <Briefcase className="h-12 sm:h-16 w-12 sm:w-16 mx-auto text-gray-400 dark:text-gray-500" />
                        <p className="mt-4 text-base sm:text-lg font-medium text-gray-900 dark:text-white">
                          No Recent Activities
                        </p>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                          No recent activities to display at the moment.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
            {/* <div>
              <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
                <CardHeader>
                  <CardTitle className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 p-4 sm:p-6">
                  <Button
                    asChild
                    className="w-full bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg text-sm sm:text-base"
                  >
                    <Link to="/admin/users/create">Create New User</Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full border-primary text-primary hover:bg-primary/10 rounded-lg text-sm sm:text-base"
                  >
                    <Link to="/admin/jobs/create">Post a Job</Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full border-primary text-primary hover:bg-primary/10 rounded-lg text-sm sm:text-base"
                  >
                    <Link to="/admin/settings">System Settings</Link>
                  </Button>
                </CardContent>
              </Card>
            </div> */}
          </div>
        </motion.div>
      </div>
      {/* Mobile Bottom Navbar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-50 rounded-t-xl">
        <nav className="flex justify-around p-2">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex flex-col items-center p-2 rounded-lg transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900"
                }`
              }
            >
              <link.icon className="h-5 w-5" />
              <span className="text-xs mt-1">{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
};

function StatCard({ title, value, link }) {
  return (
    <Card className="border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-shadow duration-300 bg-white dark:bg-gray-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm sm:text-base font-medium text-gray-600 dark:text-gray-300">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
          {value.toLocaleString()}
        </div>
        <Link
          to={link}
          className="mt-2 text-primary hover:text-primary/80 text-sm underline"
        >
          View all
        </Link>
      </CardContent>
    </Card>
  );
}

export default AdminDashboard;