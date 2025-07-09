import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { useToast } from "../components/ui/sonner";
import { useAuth } from "../hooks/useAuth";
import ApplicationStatus from "../components/jobseeker/ApplicationStatus";
import ApplicantList from "../components/employer/ApplicantList";
import { getApplications } from "../api/applications";

// Applications page for job seekers (status) or employers (applicant management)
function Applications() {
  const { user, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState({
    applications: [],
    loading: true,
  });
  const { toast } = useToast();

  useEffect(() => {
    const fetchApplications = async () => {
      if (!user) return;
      try {
        setApplications.state(true);
        const data = await getApplications(
          user.role === "employer" ? { jobId: "" } : {}
        );
        setApplications(data.applications);
      } catch (error) {
        toast({
          title: "Error",
          description: error.message || "Failed to load applications.",
          variant: "destructive",
        });
      } finally {
        setApplications.state(false);
      }
    };
    fetchApplications();
  }, [user, toast]);

  if (authLoading || applications.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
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
              {user.role === "jobseeker"
                ? "My Applications"
                : "Applicant Management"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {user.role === "jobseeker" ? (
              <ApplicationStatus applications={applications} />
            ) : (
              <ApplicantList applications={applications} />
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Applications;
