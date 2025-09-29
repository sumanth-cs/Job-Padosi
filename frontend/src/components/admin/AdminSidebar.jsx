import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  FileText, 
  Settings, 
  Star, 
  DollarSign, 
  AlertCircle,
  Share2,
  CreditCard
} from 'lucide-react';

const AdminSidebar = () => {
  const links = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/jobs', icon: Briefcase, label: 'Jobs' },
    { to: '/admin/applications', icon: FileText, label: 'Applications' },
    { to: '/admin/reports', icon: AlertCircle, label: 'Reports' },
    { to: '/admin/social-media-settings', icon: Share2, label: 'Social Media' },
    { to: '/admin/payment-settings', icon: CreditCard, label: 'Payment Settings' },
    { to: '/admin/website-settings', icon: Settings, label: 'Website Settings' }
    // { to: '/admin/reviews', icon: Star, label: 'Reviews' },
    // { to: '/admin/payments', icon: DollarSign, label: 'Payments' },
    // { to: '/admin/settings', icon: Settings, label: 'System Settings' },
  ];

  return (
    <motion.aside
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="hidden md:block w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-screen sticky top-0"
    >
      <div className="p-4 h-full flex flex-col">
        <div className="mb-8 p-2">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            <span className="text-primary">JOB</span> PADOSI
          </h1>
          <p className="text-xs text-gray-600 dark:text-gray-300">Admin Panel</p>
        </div>
        <nav className="flex-1 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900'
                }`
              }
            >
              <link.icon className="h-5 w-5" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto p-4 text-sm text-gray-600 dark:text-gray-300">
          <p>© {new Date().getFullYear()} Job Padosi</p>
        </div>
      </div>
    </motion.aside>
  );
};

export default AdminSidebar;