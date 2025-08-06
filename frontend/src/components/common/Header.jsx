import { Link, NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Menu, X, Home, Briefcase, FileText, User, LogOut, MessageSquare, Building, ChevronDown } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import logo from '@/assets/logo-JP.png'; // Adjust the path as necessary
const navLinks = {
  public: [
    { to: '/', label: 'Home', icon: Home },
    {
      to: '/jobs',
      label: 'Jobs',
      icon: Briefcase,
      dropdown: [
        { label: 'Popular Categories', items: [
          { to: '/jobs?category=IT', label: 'IT Jobs' },
          { to: '/jobs?category=Sales', label: 'Sales Jobs' },
          { to: '/jobs?category=Marketing', label: 'Marketing Jobs' },
          { to: '/jobs?category=Data Science', label: 'Data Science Jobs' },
          { to: '/jobs?category=HR', label: 'HR Jobs' },
          { to: '/jobs?category=Engineering', label: 'Engineering Jobs' },
        ]},
        { label: 'Jobs in Demand', items: [
          { to: '/jobs?type=fresher', label: 'Fresher Jobs' },
          { to: '/jobs?type=mnc', label: 'MNC Jobs' },
          { to: '/jobs?type=remote', label: 'Remote Jobs' },
          { to: '/jobs?type=work-from-home', label: 'Work from Home Jobs' },
          { to: '/jobs?type=walk-in', label: 'Walk-in Jobs' },
          { to: '/jobs?type=part-time', label: 'Part-time Jobs' },
        ]},
        { label: 'Jobs by Location', items: [
          { to: '/jobs?location=Delhi', label: 'Jobs in Delhi' },
          { to: '/jobs?location=Mumbai', label: 'Jobs in Mumbai' },
          { to: '/jobs?location=Bangalore', label: 'Jobs in Bangalore' },
          { to: '/jobs?location=Hyderabad', label: 'Jobs in Hyderabad' },
          { to: '/jobs?location=Chennai', label: 'Jobs in Chennai' },
          { to: '/jobs?location=Pune', label: 'Jobs in Pune' },
        ]},
      ],
    },
    {
      to: '/companies',
      label: 'Companies',
      icon: Building,
      dropdown: [
        { label: 'Explore Categories', items: [
          { to: '/companies?type=unicorn', label: 'Unicorn' },
          { to: '/companies?type=mnc', label: 'MNC' },
          { to: '/companies?type=startup', label: 'Startup' },
          { to: '/companies?type=product-based', label: 'Product Based' },
          { to: '/companies?type=internet', label: 'Internet' },
        ]},
        { label: 'Explore Collections', items: [
          { to: '/companies?collection=top', label: 'Top Companies' },
          { to: '/companies?collection=it', label: 'IT Companies' },
          { to: '/companies?collection=fintech', label: 'Fintech Companies' },
          { to: '/companies?collection=sponsored', label: 'Sponsored Companies' },
          { to: '/companies?collection=featured', label: 'Featured Companies' },
        ]},
        { label: 'Research Companies', items: [
          { to: '/resources/interview-questions', label: 'Interview Questions' },
          { to: '/resources/salaries', label: 'Company Salaries' },
          { to: '/resources/reviews', label: 'Company Reviews' },
          { to: '/resources/salary-calculator', label: 'Salary Calculator' },
        ]},
      ],
    },
    {
      to: '/services',
      label: 'Services',
      icon: FileText,
      dropdown: [
        { label: 'Resume Writing', items: [
          { to: '/services/resume-writing/text', label: 'Text Resume' },
          { to: '/services/resume-writing/visual', label: 'Visual Resume' },
          { to: '/services/resume-critique', label: 'Resume Critique' },
        ]},
        { label: 'Find Jobs', items: [
          { to: '/services/jobs4u', label: 'Jobs4u' },
          { to: '/services/priority-applicant', label: 'Priority Applicant' },
        ]},
        { label: 'Get Recruiter\'s Attention', items: [
          { to: '/services/resume-display', label: 'Resume Display' },
        ]},
        { label: 'Monthly Subscriptions', items: [
          { to: '/services/subscriptions', label: 'Basic & Premium Plans' },
        ]},
        { label: 'Free Resume Resources', items: [
          { to: '/services/resume-maker', label: 'Resume Maker' },
          { to: '/services/resume-quality-score', label: 'Resume Quality Score' },
          { to: '/services/resume-samples', label: 'Resume Samples' },
          { to: '/services/job-letter-samples', label: 'Job Letter Samples' },
        ]},
        { to: '/services/contact', label: 'Contact Us' },
      ],
    },
  ],
  jobseeker: [
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/applications', label: 'Applications', icon: FileText },
    { to: '/messages', label: 'Messages', icon: MessageSquare },
  ],
  employer: [
    { to: '/post-job', label: 'Post Job', icon: FileText },
    { to: '/applications', label: 'Applications', icon: FileText },
    { to: '/messages', label: 'Messages', icon: MessageSquare },
    { to: '/employer/analytics', label: 'Analytics', icon: FileText },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: Home },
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
            <img src={logo} alt="Job Padosi Logo" className="h-20 w-auto" />
            <span className="text-primary">JOB</span>
            <span className="text-foreground">PADOSI</span>
          </Link>
          <nav className="flex items-center gap-6">
            {navLinks.public.map((link) => (
              <div key={link.to} className="relative">
                {link.dropdown ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary">
                        {link.label}
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64">
                      {link.dropdown.map((group, idx) => (
                        <div key={idx} className="py-2">
                          {group.label && (
                            <h4 className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              {group.label}
                            </h4>
                          )}
                          {group.items?.map((item) => (
                            <DropdownMenuItem key={item.to} asChild>
                              <Link to={item.to} className="text-sm">
                                {item.label}
                              </Link>
                            </DropdownMenuItem>
                          ))}
                          {group.to && (
                            <DropdownMenuItem asChild>
                              <Link to={group.to} className="text-sm">
                                {group.label}
                              </Link>
                            </DropdownMenuItem>
                          )}
                        </div>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      `text-sm font-medium transition-colors hover:text-primary ${
                        isActive ? 'text-primary' : 'text-muted-foreground'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                )}
              </div>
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
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="flex items-center gap-1">
                      Login <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem asChild>
                      <Link to="/login">Jobseeker Login</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/admin/login">Employer Login</Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button asChild size="sm">
                  <Link to="/signup">Sign Up</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      {/* Mobile Header */}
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
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', ease: 'easeInOut', duration: 0.3 }}
              className="fixed top-0 left-0 h-full w-64 bg-background z-50 shadow-lg"
            >
              <div className="flex flex-col h-full p-4">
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
                <nav className="flex-1 space-y-1 overflow-y-auto">
                  <div className="space-y-2">
                    {navLinks.public.map(({ to, label, icon: Icon, dropdown }) => (
                      <div key={to}>
                        {dropdown ? (
                          <>
                            <div className="flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium text-foreground hover:bg-accent">
                              <Icon className="h-5 w-5" />
                              {label}
                            </div>
                            {dropdown.map((group, idx) => (
                              <div key={idx} className="pl-6">
                                {group.label && (
                                  <h4 className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                    {group.label}
                                  </h4>
                                )}
                                {group.items?.map((item) => (
                                  <NavLink
                                    key={item.to}
                                    to={item.to}
                                    onClick={() => setMobileSidebarOpen(false)}
                                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-accent"
                                  >
                                    {item.label}
                                  </NavLink>
                                ))}
                                {group.to && (
                                  <NavLink
                                    to={group.to}
                                    onClick={() => setMobileSidebarOpen(false)}
                                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-accent"
                                  >
                                    {group.label}
                                  </NavLink>
                                )}
                              </div>
                            ))}
                          </>
                        ) : (
                          <NavLink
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
                        )}
                      </div>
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