import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import { useAuth } from '@/hooks/useAuth';
import { getAnalytics } from '@/api/admin';
import { toast } from '@/components/ui/sonner';

function Analytics() {
  const { user, token } = useAuth();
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
    if (user && user.role === 'admin') {
      fetchAnalytics();
      // Set up polling for real-time updates
      const interval = setInterval(fetchAnalytics, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }
  }, [user, token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Unauthorized Access</h2>
          <p className="text-muted-foreground mt-2">
            You don't have permission to view this page.
          </p>
        </div>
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
          className="p-4 md:p-8"
        >
          <div className="max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold text-primary mb-6">Analytics Dashboard</h1>
            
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

            <Card className="p-4">
              <p className="text-sm text-muted-foreground">
                Last updated: {new Date(stats.updatedAt).toLocaleString()}
              </p>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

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

export default Analytics;