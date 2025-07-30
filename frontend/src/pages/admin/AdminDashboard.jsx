import { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { useAuth } from "@/hooks/useAuth";
import { getAnalytics, getApplications } from "@/api/admin";
import { toast } from "@/components/ui/sonner";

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
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [applicationsData] = await Promise.all([
        getApplications({ page: 1, limit: 4 }, token),
      ]);

      // Validate and map applications data
      const activities = (applicationsData?.applications || []).map(
        (app, index) => ({
          id: index + 1,
          action: `Application submitted for ${
            app.jobId?.title || "Unknown Job"
          }`,
          time: new Date(app.appliedAt).toLocaleString(),
        })
      );

      setRecentActivities(activities);
      setErrorCount(0); // Reset error count on success
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setErrorCount((prev) => prev + 1);
      toast.error("Failed to load dashboard data", {
        description: error.message || "An error occurred while fetching data.",
        action: { label: "Close", onClick: () => {} },
      });

      if (errorCount >= MAX_RETRIES - 1) {
        setRecentActivities([]);
      }
    } finally {
      setLoading(false);
    }
  }, [user, token, errorCount]);

  useEffect(() => {
    if (!authLoading && errorCount < MAX_RETRIES) {
      fetchDashboardData();
      const interval = setInterval(fetchDashboardData, 60000); // Poll every 60 seconds
      return () => clearInterval(interval);
    }
  }, [authLoading, errorCount, fetchDashboardData]);


    const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const data = await getAnalytics(token);
      setStats(data);
    } catch (error) {
      toast.error('Failed to load analytics', {
        description: error.message || 'An error occurred while fetching analytics.',
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchAnalytics();
      // Set up polling for real-time updates
      const interval = setInterval(fetchAnalytics, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }
  }, [user, token]);

  if (authLoading || (loading && errorCount === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="container py-12 text-center">
        <h2 className="text-2xl font-bold">Unauthorized Access</h2>
        <p className="text-muted-foreground">
          You don't have permission to view this page.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex-1 p-4 md:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8 max-w-7xl mx-auto"
        >
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>

          {/* Analytics Cards */}
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
          </div>

          {/* Last Updated */}
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">
              Last updated: {new Date(stats.updatedAt).toLocaleString()}
            </p>
          </Card>

          {/* Recent Activities */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivities.length > 0 ? (
                      recentActivities.map((activity) => (
                        <motion.div
                          key={activity.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3 }}
                          className="flex items-center gap-4 p-2 hover:bg-secondary/50 rounded"
                        >
                          <div className="h-2 w-2 rounded-full bg-primary" />
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {activity.action}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {activity.time}
                            </p>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No recent activities.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button asChild className="w-full">
                    <Link to="/admin/users/create">Create New User</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link to="/admin/jobs/create">Post a Job</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link to="/admin/settings">System Settings</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Reusable StatCard component
function StatCard({ title, value, link }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value.toLocaleString()}</div>
        <Button asChild variant="link" className="p-0 h-auto mt-2">
          <Link to={link}>View all</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default AdminDashboard;
