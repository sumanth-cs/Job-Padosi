// frontend/src/components/common/Header.jsx
import { Link, NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { motion } from 'framer-motion';

const navLinks = {
  public: [
    { to: '/', label: 'Home' },
    { to: '/jobs', label: 'Jobs' },
    { to: '/resources', label: 'Resources' },
  ],
  jobseeker: [
    { to: '/profile', label: 'Profile' },
    { to: '/applications', label: 'Applications' },
    { to: '/resume-builder', label: 'Resume Builder' },
  ],
  employer: [
    { to: '/post-job', label: 'Post Job' },
    { to: '/applications', label: 'Applications' },
    { to: '/employer/analytics', label: 'Analytics' },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/jobs', label: 'Jobs' },
  ],
};

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-primary">JOB</span>
            <span className="text-foreground">PADOSI</span>
          </Link>
        </motion.div>

        <nav className="hidden md:flex items-center gap-6">
          {/* Public links */}
          {navLinks.public.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-primary ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}

          {/* Role-based links */}
          {user && navLinks[user.role]?.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-primary ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                className="hidden sm:flex"
              >
                Logout
              </Button>
              <Link to="/profile">
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              </Link>
            </>
          ) : (
            <>
              <Button asChild variant="outline" size="sm">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/signup">Sign Up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}