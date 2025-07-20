import { Link, NavLink } from 'react-router-dom';
import { Button } from '../ui/button';
import { useAuth } from '../../hooks/useAuth';

// Common header component with role-based navigation
function Header() {
  const { user, logout } = useAuth();

  // Define navigation links for each role
  const navLinks = {
    jobseeker: [
      { to: '/jobs', label: 'Jobs' },
      { to: '/profile', label: 'Profile' },
      { to: '/applications', label: 'Applications' },
      { to: '/messages', label: 'Messages' },
      { to: '/reviews', label: 'Reviews' },
      { to: '/resume-builder', label: 'Resume Builder' },
    ],
    employer: [
      { to: '/post-job', label: 'Post Job' },
      { to: '/profile', label: 'Profile' },
      { to: '/applications', label: 'Applications' },
      { to: '/messages', label: 'Messages' },
      { to: '/payments', label: 'Payments' },
      { to: '/employer/analytics', label: 'Analytics' },
    ],
    admin: [
      { to: '/admin', label: 'Dashboard' },
      { to: '/admin/users', label: 'Users' },
      { to: '/admin/jobs', label: 'Jobs' },
      { to: '/admin/analytics', label: 'Analytics' },
      { to: '/reviews', label: 'Reviews' },
    ],
  };

  // Public links available to all users
  const publicLinks = [
    { to: '/', label: 'Home' },
    { to: '/resources', label: 'Resources' },
  ];

  return (
    <header className="bg-primary text-white py-4 px-4 sticky top-0 z-10 shadow-md">
      <div className="max-w-5xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold">Job Padosi</Link>
        <nav className="space-x-4">
          {/* Public Links */}
          {publicLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `hover:underline ${isActive ? 'font-semibold' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
          {/* Role-based Links or Auth Links */}
          {user ? (
            <>
              {/* Role-specific Links */}
              {navLinks[user.role]?.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => `hover:underline ${isActive ? 'font-semibold' : ''}`}
                >
                  {link.label}
                </NavLink>
              ))}
              <Button variant="secondary" size="sm" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <NavLink to="/login">
                <Button variant="secondary" size="sm">Login</Button>
              </NavLink>
              <NavLink to="/signup">
                <Button variant="secondary" size="sm">Signup</Button>
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;