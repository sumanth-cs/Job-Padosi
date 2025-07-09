import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Button } from '../ui/button';
import { toast } from '../ui/sonner';
import { getUsers, deleteUser } from '../../api/admin';

// Reusable user list component for admin
function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const data = await getUsers();
        setUsers(data.users);
      } catch (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load users.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [toast]);

  // Handle user deletion
  const handleDeleteUser = async (userId) => {
    try {
      await deleteUser(userId);
      setUsers(users.filter((u) => u._id !== userId));
      toast({
        title: 'Success',
        description: 'User deleted successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete user.',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((u) => (
          <motion.tr
            key={u._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <TableCell>{u.name}</TableCell>
            <TableCell>{u.email}</TableCell>
            <TableCell className="capitalize">{u.role}</TableCell>
            <TableCell>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDeleteUser(u._id)}
                disabled={u._id === user.id}
              >
                Delete
              </Button>
            </TableCell>
          </motion.tr>
        ))}
      </TableBody>
    </Table>
  );
}

export default UserList;