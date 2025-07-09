import { Button } from '../ui/button';
import { useAuth } from '../../hooks/useAuth';

// Admin header with logout functionality
function AdminHeader() {
  const { logout } = useAuth();

  return (
    <header className="bg-primary text-white p-4 flex justify-between items-center">
      <h1 className="text-xl font-semibold">Job Padosi Admin</h1>
      <Button variant="secondary" onClick={logout}>
        Logout
      </Button>
    </header>
  );
}

export default AdminHeader;