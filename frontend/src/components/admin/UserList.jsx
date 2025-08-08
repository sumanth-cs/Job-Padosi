import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/sonner';
import { getUsers, deleteUser } from '@/api/admin';
import { Trash2 } from 'lucide-react';
import { Briefcase } from 'lucide-react';

function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const data = await getUsers();
        setUsers(data.users || []);
      } catch (error) {
        toast.error('Failed to load users', {
          description: error.message || 'An error occurred while fetching users.',
          action: { label: 'Close', onClick: () => {} },
        });
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleDeleteUser = async (userId) => {
    try {
      await deleteUser(userId);
      setUsers(users.filter((u) => u._id !== userId));
      toast.success('User deleted successfully', {
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to delete user', {
        description: error.message || 'An error occurred.',
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary text-lg font-medium">
        Loading...
      </div>
    );
  }

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-gray-800">
      <Table>
        <TableHeader className="sticky top-0 bg-gray-50 dark:bg-gray-900">
          <TableRow>
            <TableHead className="text-gray-900 dark:text-white">Name</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Email</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Role</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <motion.tr
              key={u._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
            >
              <TableCell className="text-gray-900 dark:text-white">{u.name}</TableCell>
              <TableCell className="text-gray-900 dark:text-white">{u.email}</TableCell>
              <TableCell className="text-gray-900 dark:text-white capitalize">{u.role}</TableCell>
              <TableCell>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteUser(u._id)}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </TableCell>
            </motion.tr>
          ))}
        </TableBody>
      </Table>
      {users.length === 0 && (
        <div className="text-center py-12">
          <Briefcase className="h-16 w-16 mx-auto text-gray-400 dark:text-gray-500" />
          <p className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No Users Found</p>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">There are no users to display at the moment.</p>
        </div>
      )}
    </div>
  );
}

export default UserList;