import { Link, NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Menu, X, Home, Briefcase, FileText, User, LogOut } from 'lucide-react';

const navLinks = {
  public: [
    { to: '/', label: 'Home', icon: Home },
    { to: '/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/resources', label: 'Resources', icon: FileText },
  ],
  jobseeker: [
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/applications', label: 'Applications', icon: FileText },
    { to: '/resume-builder', label: 'Resume Builder', icon: FileText },
  ],
  employer: [
    { to: '/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/post-job', label: 'Post Job', icon: FileText },
    { to: '/applications', label: 'Applications', icon: FileText },
    { to: '/employer/analytics', label: 'Analytics', icon: FileText },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: Home },
    { to: '/admin/users', label: 'Users', icon: User },
    { to: '/admin/jobs', label: 'Jobs', icon: Briefcase },
  ],
};

export default function Header() {
  const { user, logout } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <>
      {/* Desktop Header */}
      <header className="hidden md:block sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-primary">JOB</span>
            <span className="text-foreground">PADOSI</span>
          </Link>

          <nav className="flex items-center gap-6">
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
            {user &&
              navLinks[user.role]?.map((link) => (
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
                <Button variant="outline" size="sm" onClick={logout}>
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

      {/* Mobile Header (always visible) */}
      <div className="md:hidden sticky top-0 z-30 w-full bg-background border-b">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-primary">JOB</span>
            <span className="text-foreground">PADOSI</span>
          </Link>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileSidebarOpen(true)}
            className="h-10 w-10"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40"
              onClick={() => setMobileSidebarOpen(false)}
            />
            
            {/* Sidebar Content */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', ease: 'easeInOut', duration: 0.3 }}
              className="fixed top-0 left-0 h-full w-64 bg-background z-50 shadow-lg"
            >
              <div className="flex flex-col h-full p-4">
                {/* Header */}
                <div className="flex justify-between items-center mb-8 p-2">
                  <Link to="/" className="flex items-center gap-2 font-bold text-xl" onClick={() => setMobileSidebarOpen(false)}>
                    <span className="text-primary">JOB</span>
                    <span className="text-foreground">PADOSI</span>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="h-9 w-9"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto">
                  <div className="space-y-2">
                    {navLinks.public.map(({ to, label, icon: Icon }) => (
                      <NavLink
                        key={to}
                        to={to}
                        onClick={() => setMobileSidebarOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium ${
                            isActive
                              ? 'bg-primary/10 text-primary'
                              : 'text-foreground hover:bg-accent'
                          }`
                        }
                      >
                        <Icon className="h-5 w-5" />
                        {label}
                      </NavLink>
                    ))}
                  </div>

                  {user && (
                    <>
                      <div className="border-t border-border my-4"></div>
                      <h4 className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {user.role === 'jobseeker' ? 'Candidate' : user.role}
                      </h4>
                      <div className="space-y-2">
                        {navLinks[user.role]?.map(({ to, label, icon: Icon }) => (
                          <NavLink
                            key={to}
                            to={to}
                            onClick={() => setMobileSidebarOpen(false)}
                            className={({ isActive }) =>
                              `flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium ${
                                isActive
                                  ? 'bg-primary/10 text-primary'
                                  : 'text-foreground hover:bg-accent'
                              }`
                            }
                          >
                            <Icon className="h-5 w-5" />
                            {label}
                          </NavLink>
                        ))}
                      </div>
                    </>
                  )}
                </nav>

                {/* Footer */}
                <div className="mt-auto pt-4 border-t border-border">
                  {user ? (
                    <>
                      <Link
                        to="/profile"
                        onClick={() => setMobileSidebarOpen(false)}
                        className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-accent"
                      >
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{user.name}</p>
                          <p className="text-xs text-muted-foreground">View profile</p>
                        </div>
                      </Link>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          logout();
                          setMobileSidebarOpen(false);
                        }}
                        className="w-full justify-start gap-3 px-3 py-3 h-auto text-base font-medium text-foreground hover:bg-accent"
                      >
                        <LogOut className="h-5 w-5" />
                        Logout
                      </Button>
                    </>
                  ) : (
                    <div className="space-y-2">
                      <Button asChild className="w-full">
                        <Link to="/signup" onClick={() => setMobileSidebarOpen(false)}>
                          Sign Up
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="w-full">
                        <Link to="/login" onClick={() => setMobileSidebarOpen(false)}>
                          Login
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}