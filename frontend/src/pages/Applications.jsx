import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/sonner';
import { useAuth } from '@/hooks/useAuth';
import ApplicationStatus from '@/components/jobseeker/ApplicationStatus';
import ApplicantList from '@/components/employer/ApplicantList';
import { getApplications } from '@/api/applications';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

function Applications() {
  const { user, token, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchApplications = async () => {
      if (!user || !token) {
        toast.warning('Please log in to view applications.', {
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
          // toast.error(error.message || 'Failed to load applications.', {
          //   action: { label: 'Close', onClick: () => {} },
          // });
          console.error('Fetch applications error:', error);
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
      <div className="min-h-screen flex items-center justify-center text-primary text-lg font-medium">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Unauthorized
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-10 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        <Card className="border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-shadow duration-300 bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              {user.role === 'jobseeker' ? 'My Applications' : 'Applicant Management'}
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {user.role === 'jobseeker'
                ? 'Track the status of your job applications'
                : 'Manage applications for your job postings'}
            </p>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {applications.length > 0 ? (
              user.role === 'jobseeker' ? (
                <ApplicationStatus applications={applications} />
              ) : (
                <ApplicantList applications={applications} />
              )
            ) : (
              <div className="text-center py-12">
                <Briefcase className="h-16 w-16 mx-auto text-gray-400 dark:text-gray-500" />
                <p className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                  {user.role === 'jobseeker'
                    ? 'No Applications Yet'
                    : 'No Applications Received'}
                </p>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  {user.role === 'jobseeker'
                    ? 'Start applying to jobs to see your applications here.'
                    : 'No one has applied to your jobs yet.'}
                </p>
                {user.role === 'jobseeker' && (
                  <Button
                    asChild
                    className="mt-6 bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
                  >
                    <Link to="/jobs">Explore Jobs</Link>
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Applications;