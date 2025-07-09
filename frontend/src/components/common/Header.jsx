import { Link, NavLink } from 'react-router-dom';
import { Button } from '../ui/button';
import { useAuth } from '../../hooks/useAuth';

// Common header component with navigation
function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-primary text-white py-4 px-4 sticky top-0 z-10 shadow-md">
      <div className="max-w-5xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold">Job Padosi</Link>
        <nav className="space-x-4">
          <NavLink
            to="/"
            className={({ isActive }) => `hover:underline ${isActive ? 'font-semibold' : ''}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/jobs"
            className={({ isActive }) => `hover:underline ${isActive ? 'font-semibold' : ''}`}
          >
            Jobs
          </NavLink>
          <NavLink
            to="/resources"
            className={({ isActive }) => `hover:underline ${isActive ? 'font-semibold' : ''}`}
          >
            Resources
          </NavLink>
          {user ? (
            <>
              <NavLink
                to={user.role === 'admin' ? '/admin' : '/profile'}
                className={({ isActive }) => `hover:underline ${isActive ? 'font-semibold' : ''}`}
              >
                {user.role === 'admin' ? 'Admin' : 'Profile'}
              </NavLink>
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