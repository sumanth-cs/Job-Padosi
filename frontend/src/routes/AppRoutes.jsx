import { Routes, Route } from "react-router-dom";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Home from "@/pages/Home";
import JobSearch from "@/pages/JobSearch";
import JobDetail from "@/pages/JobDetail";
import JobPostForm from "@/components/employer/JobPostForm";
import Profile from "@/pages/Profile";
import Applications from "@/pages/Applications";
import Messages from "@/pages/Messages";
import Payments from "@/pages/Payments";
import Reviews from "@/pages/Reviews";
import Resources from "@/pages/Resources";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import UserManagement from "@/pages/admin/UserManagement";
import JobManagement from "@/pages/admin/JobManagement";
import AdminApplications from "@/pages/admin/Applications";
import AdminReviews from "@/pages/admin/Reviews";
import AdminPayments from "@/pages/admin/Payments";
import AdminSettings from "@/pages/admin/AdminSettings";
import NotFound from "@/pages/NotFound";
import ProtectedRoute from "@/routes/ProtectedRoute";
import AnalyticsDashboard from "@/components/employer/AnalyticsDashboard";
import Analytics from "@/components/admin/Analytics";
import AdminLogin from "@/pages/admin/AdminLogin";
import Companies from "@/pages/Companies";
import ResumeBuilder from "@/components/jobseeker/ResumeBuilder";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import CompanyDetail from "@/pages/CompanyDetail";
import ReportManagement from "@/pages/admin/ReportManagement";
import EmployerJobManagement from "@/components/employer/JobManagement";
import EmployerDashboard from "@/components/employer/EmployerDashboard";
import Terms from "@/pages/Terms";
import Disclaimer from "@/pages/Disclaimer";
import FAQ from "@/pages/FAQ";
import Privacy from "@/pages/Privacy";
import PaymentPage from "@/pages/PaymentPage";
import SocialMediaSettings from "@/pages/admin/SocialMediaSettings";
import PaymentSettings from "@/pages/admin/PaymentSettings";
import WebsiteSettings from "@/pages/admin/WebsiteSettings";
import Training from "@/pages/services/Training";
import InterviewPreparation from "@/pages/services/InterviewPreparation";
import Internship from "@/pages/services/Internship";

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/jobs/:id" element={<JobDetail />} />
      <Route path="/resources" element={<Resources />} />
      <Route path="/companies" element={<Companies />} />
      <Route path="/companies/:id" element={<CompanyDetail />} />
      <Route path="/services/resume-maker" element={<ResumeBuilder />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/disclaimer" element={<Disclaimer />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/payment" element={<PaymentPage />} />
      <Route path="/services/training" element={<Training />} />
      <Route
        path="/services/interview-preparation"
        element={<InterviewPreparation />}
      />
      <Route path="/services/internship" element={<Internship />} />
      {/* Protected Routes */}
      <Route
        path="/jobs"
        element={
          <ProtectedRoute allowedRoles={["jobseeker", "admin", "employer"]}>
            <JobSearch />
          </ProtectedRoute>
        }
      />
      <Route
        path="/post-job"
        element={
          <ProtectedRoute allowedRoles={["employer"]}>
            <JobPostForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs/edit/:id"
        element={
          <ProtectedRoute allowedRoles={["employer"]}>
            <JobPostForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={["jobseeker", "employer"]}>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/applications"
        element={
          <ProtectedRoute allowedRoles={["jobseeker", "employer"]}>
            <Applications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/messages"
        element={
          <ProtectedRoute allowedRoles={["jobseeker", "employer"]}>
            <Messages />
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute allowedRoles={["employer", "jobseeker"]}>
            <Payments />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <ReportManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviews"
        element={
          <ProtectedRoute allowedRoles={["jobseeker", "admin"]}>
            <Reviews />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employer/jobs"
        element={
          <ProtectedRoute allowedRoles={["employer"]}>
            <EmployerJobManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employer/dashboard"
        element={
          <ProtectedRoute allowedRoles={["employer"]}>
            <EmployerDashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route path="/admin">
        <Route
          index
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UserManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="jobs"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <JobManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="applications"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminApplications />
            </ProtectedRoute>
          }
        />
        <Route
          path="reviews"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminReviews />
            </ProtectedRoute>
          }
        />
        <Route
          path="payments"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminPayments />
            </ProtectedRoute>
          }
        />
        <Route
          path="settings"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="reports"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ReportManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="social-media-settings"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <SocialMediaSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="payment-settings"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <PaymentSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="analytics"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Analytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="website-settings"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <WebsiteSettings />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/employer/analytics"
        element={
          <ProtectedRoute allowedRoles={["employer"]}>
            <EmployerDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
