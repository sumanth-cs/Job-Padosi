import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { toast } from '../ui/sonner';
import { useAuth } from '../../hooks/useAuth';
import { apiRequest } from '../../utils/apiHelpers';

// Employer analytics dashboard for job and application stats
function AnalyticsDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({ jobsPosted: 0, applicationsReceived: 0 });
  const [loading, setLoading] = useState(true);

  // Fetch employer analytics
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const response = await apiRequest({
          method: 'GET',
          url: 'employer/analytics',
          headers: { Authorization: `Bearer ${user.token}` },
        });
        setStats(response || { jobsPosted: 0, applicationsReceived: 0 });
      } catch (error) {
        toast.error('Failed to load analytics', {
          description: error.message || 'An error occurred while fetching analytics.',
          action: { label: 'Close', onClick: () => {} },
        });
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchAnalytics();
  }, [user]);

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user || user.role !== 'employer') {
    return <div className="min-h-screen flex items-center justify-center">Unauthorized</div>;
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto"
      >
        <h1 className="text-3xl font-bold text-primary mb-6">Employer Analytics</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">Jobs Posted</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.jobsPosted}</p>
            </CardContent>
          </Card>
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">Applications Received</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.applicationsReceived}</p>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
}

export default AnalyticsDashboard;