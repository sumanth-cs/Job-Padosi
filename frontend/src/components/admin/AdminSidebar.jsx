import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Users, Briefcase, FileText, Settings, Star, DollarSign } from 'lucide-react';

const AdminSidebar = () => {
  const links = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/jobs', icon: Briefcase, label: 'Jobs' },
    { to: '/admin/applications', icon: FileText, label: 'Applications' },
    // { to: '/admin/reviews', icon: Star, label: 'Reviews' },
    { to: '/admin/payments', icon: DollarSign, label: 'Payments' },
    { to: '/admin/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <motion.aside
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="hidden md:block w-64 border-r h-screen sticky top-0 bg-white"
    >
      <div className="p-4 h-full flex flex-col">
        <div className="mb-8 p-2">
          <h1 className="text-xl font-bold">
            <span className="text-primary">JOB</span> PADOSI
          </h1>
          <p className="text-xs text-muted-foreground">Admin Panel</p>
        </div>
        <nav className="flex-1 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'hover:bg-secondary/50 text-muted-foreground'
                }`
              }
            >
              <link.icon className="h-5 w-5" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto p-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Job Padosi</p>
        </div>
      </div>
    </motion.aside>
  );
};

export default AdminSidebar;