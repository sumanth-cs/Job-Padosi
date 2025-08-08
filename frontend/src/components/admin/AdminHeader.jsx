import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

function AdminHeader() {
  const { logout } = useAuth();
  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center sticky top-0 z-10">
      <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Job Padosi Admin</h1>
      <Button
        variant="outline"
        onClick={logout}
        className="border-primary text-primary hover:bg-primary/10 rounded-lg"
      >
        Logout
      </Button>
    </header>
  );
}

export default AdminHeader;