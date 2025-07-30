import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from '../components/ui/sonner';
import { useAuth } from '../hooks/useAuth';
import ApplicationStatus from '../components/jobseeker/ApplicationStatus';
import ApplicantList from '../components/employer/ApplicantList';
import { getApplications } from '../api/applications';
import { useNavigate } from 'react-router-dom';

function Applications() {
  const { user, token, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchApplications = async () => {
      if (!user || !token) {
        toast.error('Please log in to view applications.', {
          action: { label: 'Close', onClick: () => {} },
        });
        navigate('/login');
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const query = user.role === 'jobseeker' ? { applicantId: user._id } : {};
        const data = await getApplications(query, token);
        setApplications(data.applications || []);
      } catch (error) {
        if (error.response?.status !== 401) {
          toast.error(error.message || 'Failed to load applications.', {
            action: { label: 'Close', onClick: () => {} },
          });
        }
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading) {
      fetchApplications();
    }
  }, [user, token, authLoading, navigate]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Unauthorized
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">
              {user.role === 'jobseeker' ? 'My Applications' : 'Applicant Management'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {applications.length > 0 ? (
              user.role === 'jobseeker' ? (
                <ApplicationStatus applications={applications} />
              ) : (
                <ApplicantList applications={applications} />
              )
            ) : (
              <p className="text-muted-foreground text-center">
                {user.role === 'jobseeker'
                  ? 'You haven’t applied to any jobs yet.'
                  : 'No applications found for your jobs.'}
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Applications;