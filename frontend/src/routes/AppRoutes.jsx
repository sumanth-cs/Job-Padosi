import { Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import Signup from '../pages/Signup';
import Home from '../pages/Home';
import JobSearch from '../pages/JobSearch';
import JobDetail from '../pages/JobDetail';
import JobPostForm from '../components/employer/JobPostForm';
import Profile from '../pages/Profile';
import Applications from '../pages/Applications';
import Messages from '../pages/Messages';
import Payments from '../pages/Payments';
import AdminDashboard from '../pages/admin/AdminDashboard';
import UserManagement from '../pages/admin/UserManagement';
import JobManagement from '../pages/admin/JobManagement';
import NotFound from '../pages/NotFound';
import ProtectedRoute from './ProtectedRoute';

// Route configuration for Job Padosi with role-based access
function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/jobs/:id" element={<JobDetail />} />

      {/* Protected Routes */}
      {/* Job Search: Accessible to job seekers only */}
      <Route
        path="/jobs"
        element={
          <ProtectedRoute allowedRoles={['jobseeker']}>
            <JobSearch />
          </ProtectedRoute>
        }
      />
      {/* Job Posting: Accessible to employers only */}
      <Route
        path="/post-job"
        element={
          <ProtectedRoute allowedRoles={['employer']}>
            <JobPostForm />
          </ProtectedRoute>
        }
      />
      {/* Profile: Accessible to job seekers and employers */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={['jobseeker', 'employer']}>
            <Profile />
          </ProtectedRoute>
        }
      />
      {/* Applications: Accessible to job seekers and employers */}
      <Route
        path="/applications"
        element={
          <ProtectedRoute allowedRoles={['jobseeker', 'employer']}>
            <Applications />
          </ProtectedRoute>
        }
      />
      {/* Messages: Accessible to job seekers and employers */}
      <Route
        path="/messages"
        element={
          <ProtectedRoute allowedRoles={['jobseeker', 'employer']}>
            <Messages />
          </ProtectedRoute>
        }
      />
      {/* Payments: Accessible to employers only */}
      <Route
        path="/payments"
        element={
          <ProtectedRoute allowedRoles={['employer']}>
            <Payments />
          </ProtectedRoute>
        }
      />
      {/* Admin Routes: Accessible to admins only */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <UserManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/jobs"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <JobManagement />
          </ProtectedRoute>
        }
      />

      {/* Catch-all Route for 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;