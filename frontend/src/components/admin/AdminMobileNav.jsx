import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  FileText, 
  AlertCircle,
  Share2,
  CreditCard,
  Settings
} from 'lucide-react';

const AdminMobileNav = () => {
  const navLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/jobs', icon: Briefcase, label: 'Jobs' },
    { to: '/admin/applications', icon: FileText, label: 'Apps' },
    { to: '/admin/reports', icon: AlertCircle, label: 'Reports' },
    { to: '/admin/social-media-settings', icon: Share2, label: 'Social' },
    { to: '/admin/payment-settings', icon: CreditCard, label: 'Pay' },
    { to: '/admin/website-settings', icon: Settings, label: 'Settings' }
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-50">
      <nav className="flex justify-around p-1">
        {navLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `flex flex-col items-center p-1 rounded-lg transition-colors flex-1  min-w-0 ${
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900'
              }`
            }
          >
            <link.icon className="h-4 w-4" />
            <span className="text-xs mt-1 w-full truncate text-center">{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default AdminMobileNav;