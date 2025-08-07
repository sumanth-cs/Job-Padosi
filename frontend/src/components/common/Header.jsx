import { Link, NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Menu, X, Home, Briefcase, FileText, User, LogOut, MessageSquare, Building, ChevronDown } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import logo from '@/assets/logo-JP.png';

const navLinks = {
  public: [
    { to: '/', label: 'Home', icon: Home },
    {
      to: '/jobs',
      label: 'Jobs',
      icon: Briefcase,
      dropdown: [
        {
          label: 'Popular Categories',
          items: [
            { to: '/jobs?department=it-security', label: 'IT Jobs' },
            { to: '/jobs?department=sales', label: 'Sales Jobs' },
            { to: '/jobs?department=marketing', label: 'Marketing Jobs' },
            { to: '/jobs?department=data-science', label: 'Data Science Jobs' },
            { to: '/jobs?department=hr', label: 'HR Jobs' },
            { to: '/jobs?department=engineering-software', label: 'Engineering Jobs' },
          ],
        },
        {
          label: 'Jobs in Demand',
          items: [
            { to: '/jobs?experienceLevels=entry', label: 'Fresher Jobs' },
            { to: '/jobs?companyType=foreign-mnc,indian-mnc', label: 'MNC Jobs' },
            { to: '/jobs?workMode=remote', label: 'Remote Jobs' },
            { to: '/jobs?workMode=temp-wfh', label: 'Work from Home Jobs' },
            { to: '/jobs?jobTypes=contract', label: 'Walk-in Jobs' },
            { to: '/jobs?jobTypes=part-time', label: 'Part-time Jobs' },
          ],
        },
        {
          label: 'Jobs by Location',
          items: [
            { to: '/jobs?location=Delhi', label: 'Jobs in Delhi' },
            { to: '/jobs?location=Mumbai', label: 'Jobs in Mumbai' },
            { to: '/jobs?location=Bangalore', label: 'Jobs in Bangalore' },
            { to: '/jobs?location=Hyderabad', label: 'Jobs in Hyderabad' },
            { to: '/jobs?location=Chennai', label: 'Jobs in Chennai' },
            { to: '/jobs?location=Pune', label: 'Jobs in Pune' },
          ],
        },
      ],
    },
    {
      to: '/companies',
      label: 'Companies',
      icon: Building,
      dropdown: [
        {
          label: 'Explore Categories',
          items: [
            { to: '/companies?tags=unicorn', label: 'Unicorn' },
            { to: '/companies?tags=mnc', label: 'MNC' },
            { to: '/companies?tags=startup', label: 'Startup' },
            { to: '/companies?tags=product-based', label: 'Product Based' },
            { to: '/companies?tags=internet', label: 'Internet' },
          ],
        },
        {
          label: 'Explore Collections',
          items: [
            { to: '/companies?tags=top', label: 'Top Companies' },
            { to: '/companies?tags=it', label: 'IT Companies' },
            { to: '/companies?tags=fintech', label: 'Fintech Companies' },
            { to: '/companies?tags=sponsored', label: 'Sponsored Companies' },
            { to: '/companies?tags=featured', label: 'Featured Companies' },
          ],
        },
        {
          label: 'Research Companies',
          items: [
            { to: '/resources/interview-questions', label: 'Interview Questions' },
            { to: '/resources/salaries', label: 'Company Salaries' },
            { to: '/resources/reviews', label: 'Company Reviews' },
            { to: '/resources/salary-calculator', label: 'Salary Calculator' },
          ],
        },
      ],
    },
    {
      to: '/services',
      label: 'Services',
      icon: FileText,
      dropdown: [
        {
          label: 'Resume Writing',
          items: [
            { to: '/services/resume-writing/text', label: 'Text Resume' },
            { to: '/services/resume-writing/visual', label: 'Visual Resume' },
            { to: '/services/resume-critique', label: 'Resume Critique' },
          ],
        },
        {
          label: 'Find Jobs',
          items: [
            { to: '/services/jobs4u', label: 'Jobs4u' },
            { to: '/services/priority-applicant', label: 'Priority Applicant' },
          ],
        },
        {
          label: "Get Recruiter's Attention",
          items: [
            { to: '/services/resume-display', label: 'Resume Display' },
          ],
        },
        {
          label: 'Monthly Subscriptions',
          items: [
            { to: '/services/subscriptions', label: 'Basic & Premium Plans' },
          ],
        },
        {
          label: 'Free Resume Resources',
          items: [
            { to: '/services/resume-maker', label: 'Resume Maker' },
            { to: '/services/resume-quality-score', label: 'Resume Quality Score' },
            { to: '/services/resume-samples', label: 'Resume Samples' },
            { to: '/services/job-letter-samples', label: 'Job Letter Samples' },
          ],
        },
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
  const [openDropdown, setOpenDropdown] = useState(null);

  const toggleDropdown = (label) => {
    setOpenDropdown(openDropdown === label ? null : label);
  };

  return (
    <>
      {/* Desktop Header */}
      <header className="hidden md:block sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <img src={logo} alt="Job Padosi Logo" className="h-12 w-auto sm:h-16" />
            <span className="text-primary">JOB</span>
            <span className="text-foreground">PADOSI</span>
          </Link>
          <nav className="flex items-center gap-4 lg:gap-6">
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
                    <DropdownMenuContent className="w-64 bg-background shadow-lg rounded-lg p-2">
                      {link.dropdown.map((group, idx) => (
                        <div key={idx} className="py-2">
                          {group.label && (
                            <h4 className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              {group.label}
                            </h4>
                          )}
                          {group.items?.map((item) => (
                            <DropdownMenuItem key={item.to} asChild>
                              <Link to={item.to} className="text-sm hover:bg-accent rounded-md px-3 py-2">
                                {item.label}
                              </Link>
                            </DropdownMenuItem>
                          ))}
                          {group.to && (
                            <DropdownMenuItem asChild>
                              <Link to={group.to} className="text-sm hover:bg-accent rounded-md px-3 py-2">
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
                        isActive ? 'text-primary font-semibold' : 'text-muted-foreground'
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
                      isActive ? 'text-primary font-semibold' : 'text-muted-foreground'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Button variant="outline" size="sm" onClick={logout}>
                  Logout
                </Button>
                <Link to="/profile">
                  <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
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
                  <DropdownMenuContent className="bg-background shadow-lg rounded-lg">
                    <DropdownMenuItem asChild>
                      <Link to="/login" className="text-sm hover:bg-accent rounded-md px-3 py-2">
                        Jobseeker Login
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/admin/login" className="text-sm hover:bg-accent rounded-md px-3 py-2">
                        Employer Login
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button asChild size="sm" className="bg-primary hover:bg-primary/90">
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
            <img src={logo} alt="Job Padosi Logo" className="h-12 w-auto" />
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
              className="fixed top-0 left-0 h-full w-80 bg-background z-50 shadow-xl"
            >
              <div className="flex flex-col h-full p-4">
                <div className="flex justify-between items-center mb-6 p-2">
                  <Link
                    to="/"
                    className="flex items-center gap-2 font-bold text-xl"
                    onClick={() => setMobileSidebarOpen(false)}
                  >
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
                <nav className="flex-1 space-y-2 overflow-y-auto">
                  {navLinks.public.map(({ to, label, icon: Icon, dropdown }) => (
                    <div key={to}>
                      <div
                        className="flex items-center justify-between px-3 py-3 rounded-lg text-base font-medium hover:bg-accent cursor-pointer"
                        onClick={() => dropdown && toggleDropdown(label)}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="h-5 w-5" />
                          {label}
                        </div>
                        {dropdown && (
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${
                              openDropdown === label ? 'rotate-180' : ''
                            }`}
                          />
                        )}
                      </div>
                      {dropdown && openDropdown === label && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="pl-8 space-y-1"
                        >
                          {dropdown.map((group, idx) => (
                            <div key={idx} className="py-2">
                              {group.label && (
                                <h4 className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                  {group.label}
                                </h4>
                              )}
                              {group.items?.map((item) => (
                                <NavLink
                                  key={item.to}
                                  to={item.to}
                                  className={({ isActive }) =>
                                    `block px-3 py-2 text-sm hover:bg-accent rounded-md ${
                                      isActive ? 'text-primary font-medium' : 'text-foreground'
                                    }`
                                  }
                                  onClick={() => setMobileSidebarOpen(false)}
                                >
                                  {item.label}
                                </NavLink>
                              ))}
                              {group.to && (
                                <NavLink
                                  to={group.to}
                                  className={({ isActive }) =>
                                    `block px-3 py-2 text-sm hover:bg-accent rounded-md ${
                                      isActive ? 'text-primary font-medium' : 'text-foreground'
                                    }`
                                  }
                                  onClick={() => setMobileSidebarOpen(false)}
                                >
                                  {group.label}
                                </NavLink>
                              )}
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </div>
                  ))}
                  {user &&
                    navLinks[user.role]?.map(({ to, label, icon: Icon }) => (
                      <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium hover:bg-accent ${
                            isActive ? 'text-primary bg-accent' : 'text-foreground'
                          }`
                        }
                        onClick={() => setMobileSidebarOpen(false)}
                      >
                        <Icon className="h-5 w-5" />
                        {label}
                      </NavLink>
                    ))}
                </nav>
                <div className="border-t pt-4">
                  {user ? (
                    <>
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium text-foreground hover:bg-accent"
                        onClick={() => setMobileSidebarOpen(false)}
                      >
                        <User className="h-5 w-5" />
                        {user.name}
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          setMobileSidebarOpen(false);
                        }}
                        className="flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium text-foreground hover:bg-accent w-full text-left"
                      >
                        <LogOut className="h-5 w-5" />
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium text-foreground hover:bg-accent"
                        onClick={() => setMobileSidebarOpen(false)}
                      >
                        Jobseeker Login
                      </Link>
                      <Link
                        to="/admin/login"
                        className="flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium text-foreground hover:bg-accent"
                        onClick={() => setMobileSidebarOpen(false)}
                      >
                        Employer Login
                      </Link>
                      <Link
                        to="/signup"
                        className="flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium text-foreground hover:bg-accent"
                        onClick={() => setMobileSidebarOpen(false)}
                      >
                        Sign Up
                      </Link>
                    </>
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