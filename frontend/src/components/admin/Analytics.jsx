import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link, NavLink } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import { useAuth } from '@/hooks/useAuth';
import { getAnalytics } from '@/api/admin';
import { toast } from '@/components/ui/sonner';
import { Briefcase, LayoutDashboard, Users, FileText } from 'lucide-react';

const navLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/jobs', icon: Briefcase, label: 'Jobs' },
  { to: '/admin/applications', icon: FileText, label: 'Applications' },
];

function Analytics() {
  const { user, token, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    users: 0,
    jobs: 0,
    applications: 0,
    companies: 0,
    updatedAt: '',
  });
  const [loading, setLoading] = useState(true);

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
    if (user && user.role === 'admin' && !authLoading) {
      fetchAnalytics();
      const interval = setInterval(fetchAnalytics, 30000);
      return () => clearInterval(interval);
    }
  }, [user, token, authLoading]);

  if (authLoading || loading) {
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
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <AdminSidebar />
      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto"
        >
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6">
            Analytics Dashboard
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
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
        </motion.div>
      </div>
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
                    ? 'bg-primary/10 text-primary'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900'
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
}

function StatCard({ title, value, link }) {
  return (
    <Card className="border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-shadow duration-300 bg-white dark:bg-gray-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-300">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{value.toLocaleString()}</div>
        <Button
          asChild
          variant="link"
          className="p-0 h-auto mt-2 text-primary hover:text-primary/80 text-sm"
        >
          <Link to={link}>View all</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default Analytics;