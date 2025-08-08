import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { useAuth } from '@/hooks/useAuth';
import { getAnalytics, getApplications } from '@/api/admin';
import { toast } from '@/components/ui/sonner';
import { Briefcase } from 'lucide-react';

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

  const fetchAnalytics = async () => {
    try {
      const data = await getAnalytics(token);
      setStats(data);
    } catch (error) {
      toast.error('Failed to load analytics', {
        description: error.message || 'An error occurred while fetching analytics.',
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  const fetchDashboardData = useCallback(async () => {
    if (!user || !token) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [analyticsData, applicationsData] = await Promise.all([
        getAnalytics(token),
        getApplications({ page: 1, limit: 4 }, token),
      ]);
      setStats(analyticsData);
      const activities = (applicationsData?.applications || []).map((app, index) => ({
        id: index + 1,
        action: `Application submitted for ${app.jobId?.title || 'Unknown Job'}`,
        time: new Date(app.appliedAt).toLocaleString(),
      }));
      setRecentActivities(activities);
      setErrorCount(0);
    } catch (error) {
      setErrorCount((prev) => prev + 1);
      toast.error('Failed to load dashboard data', {
        description: error.message || 'An error occurred while fetching data.',
        action: { label: 'Close', onClick: () => {} },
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
      const interval = setInterval(fetchDashboardData, 60000);
      return () => clearInterval(interval);
    }
  }, [authLoading, errorCount, fetchDashboardData]);

  if (authLoading || (loading && errorCount === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary text-lg font-medium">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Unauthorized
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-4 sm:p-6 lg:p-8"
        >
          <div className="max-w-7xl mx-auto space-y-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
              Admin Dashboard
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard title="Total Users" value={stats.users} link="/admin/users" />
              <StatCard title="Active Jobs" value={stats.jobs} link="/admin/jobs" />
              <StatCard title="Applications" value={stats.applications} link="/admin/applications" />
              <StatCard title="Companies" value={stats.companies} link="/admin/companies" />
            </div>
            <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
              <CardContent className="p-4 sm:p-6">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Last updated: {new Date(stats.updatedAt).toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Recent Activities</CardTitle>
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
                              <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.action}</p>
                              <p className="text-xs text-gray-600 dark:text-gray-300">{activity.time}</p>
                            </div>
                          </motion.div>
                        ))
                      ) : (
                        <div className="text-center py-12">
                          <Briefcase className="h-16 w-16 mx-auto text-gray-400 dark:text-gray-500" />
                          <p className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No Recent Activities</p>
                          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">No recent activities to display at the moment.</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div>
                <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 p-4 sm:p-6">
                    <Button
                      asChild
                      className="w-full bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
                    >
                      <Link to="/admin/users/create">Create New User</Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="w-full border-primary text-primary hover:bg-primary/10 rounded-lg"
                    >
                      <Link to="/admin/jobs/create">Post a Job</Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="w-full border-primary text-primary hover:bg-primary/10 rounded-lg"
                    >
                      <Link to="/admin/settings">System Settings</Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

function StatCard({ title, value, link }) {
  return (
    <Card className="border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-shadow duration-300 bg-white dark:bg-gray-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-300">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900 dark:text-white">{value.toLocaleString()}</div>
        <Button
          asChild
          variant="link"
          className="p-0 h-auto mt-2 text-primary hover:text-primary/80"
        >
          <Link to={link}>View all</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default AdminDashboard;