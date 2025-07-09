import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

// Admin sidebar with navigation links
function AdminSidebar() {
  return (
    <motion.aside
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.3 }}
      className="w-64 bg-gray-800 text-white p-4 h-screen fixed md:static"
    >
      <h2 className="text-2xl font-bold mb-6">Admin Panel</h2>
      <nav className="space-y-2">
        <NavLink
          to="/admin"
          className={({ isActive }) =>
            `block p-2 rounded-md ${isActive ? 'bg-primary' : 'hover:bg-gray-700'}`
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/admin/users"
          className={({ isActive }) =>
            `block p-2 rounded-md ${isActive ? 'bg-primary' : 'hover:bg-gray-700'}`
          }
        >
          Users
        </NavLink>
        <NavLink
          to="/admin/jobs"
          className={({ isActive }) =>
            `block p-2 rounded-md ${isActive ? 'bg-primary' : 'hover:bg-gray-700'}`
          }
        >
          Jobs
        </NavLink>
      </nav>
    </motion.aside>
  );
}

export default AdminSidebar;