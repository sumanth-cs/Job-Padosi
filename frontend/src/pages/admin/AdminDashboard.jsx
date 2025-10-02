import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import { useAuth } from "@/hooks/useAuth";
import { getAnalytics, getApplications } from "@/api/admin";
import { toast } from "@/components/ui/sonner";
import { Briefcase, Settings, Users } from "lucide-react";
import ServicesManagement from "@/components/admin/ServicesManagement";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
  const [activeTab, setActiveTab] = useState("overview");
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
      setStats(analyticsData);
      // Fetch applications data separately
      try {
        const applicationsData = await getApplications(
          { page: 1, limit: 4 },
          token
        );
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
        console.error("Error fetching applications:", appError);
        setRecentActivities([]);
      }
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      toast.error("Failed to load dashboard data", {
        description: error.response?.data?.message || error.message || "An error occurred while fetching data.",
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
      <div className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
              Admin Dashboard
            </h1>
            {/* <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <span>Last updated: {new Date(stats.updatedAt).toLocaleTimeString()}</span>
            </div> */}
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="w-full max-w-md mx-auto sm:mx-0">
              <div className="flex space-x-1">
                <TabsTrigger value="overview" className="flex-1 text-sm sm:text-base">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="services" className="flex-1 text-sm sm:text-base">
                  Services Management
                </TabsTrigger>
              </div>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Stats Cards */}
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

              {/* Recent Activities */}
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
                
                {/* Quick Actions */}
                <div className="lg:col-span-1">
                  <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
                    <CardHeader>
                      <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">
                        Quick Actions
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6 space-y-3">
                      <Button asChild variant="outline" className="w-full justify-start">
                        <Link to="/admin/users">
                          <Users className="h-4 w-4 mr-2" />
                          Manage Users
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="w-full justify-start">
                        <Link to="/admin/jobs">
                          <Briefcase className="h-4 w-4 mr-2" />
                          Manage Jobs
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="w-full justify-start">
                        <Link to="/admin/website-settings">
                          <Settings className="h-4 w-4 mr-2" />
                          Website Settings
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Services Management Tab */}
            <TabsContent value="services" className="space-y-6">
              <ServicesManagement />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

      {/* Mobile Bottom Navbar */}
      <AdminMobileNav />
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