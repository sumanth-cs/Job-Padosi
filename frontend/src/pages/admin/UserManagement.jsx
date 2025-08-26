import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { toast } from "@/components/ui/sonner";
import AdminSidebar from "@/components/admin/AdminSidebar";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";
import { useAuth } from "@/hooks/useAuth";
import { getUsers, updateUserStatus, deleteUser } from "@/api/admin";
import {
  Trash2,
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navLinks = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/admin/users", icon: Users, label: "Users" },
  { to: "/admin/jobs", icon: Briefcase, label: "Jobs" },
  { to: "/admin/applications", icon: FileText, label: "Applications" },
];

const UserManagement = () => {
  const { user, token, loading: authLoading } = useAuth();
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const maxRetries = 3;
  const limit = 50;
  const [debugInfo, setDebugInfo] = useState(null);

  const statusColors = {
    active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    blocked: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    restricted:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  };

  useEffect(() => {
    const fetchUsers = async () => {
      if (!user || !token) {
        console.warn("No user or token available, skipping fetchUsers");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const query = {
          page,
          limit,
        };
        if (searchTerm && searchTerm.trim()) {
          query.search = searchTerm.trim();
        }
        if (roleFilter !== "all") {
          query.role = roleFilter;
        }
        ////console.log("Fetching users with query:", query);
        ////console.log("Token used:", token);
        const data = await getUsers(token, query);
        ////console.log("API response:", data);
        setDebugInfo(data);
        setUsers(data.users || []);
        setTotalPages(data.totalPages || 1);
        if (!data.users || data.users.length === 0) {
          console.warn("No users returned from API", {
            totalUsers: data.totalUsers,
            currentPage: data.currentPage,
            totalPages: data.totalPages,
          });
          toast.info("No users found", {
            description:
              "No users match the current filters or the database may be empty.",
            action: {
              label: "Clear Filters",
              onClick: () => {
                setSearchTerm("");
                setRoleFilter("all");
                setPage(1);
              },
            },
          });
        }
        setRetryCount(0);
      } catch (error) {
        console.error("Error fetching users:", {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data,
        });
        if (error.response?.status === 401) {
          toast.error("Session expired", {
            description: "Please log in again to continue.",
            action: { label: "Close", onClick: () => {} },
          });
        } else if (retryCount < maxRetries) {
          ////console.log(
            // `Retrying fetchUsers (${retryCount + 1}/${maxRetries})...`
          // );
          setTimeout(() => setRetryCount(retryCount + 1), 2000);
        } else {
          toast.error("Failed to load users", {
            description:
              error.message || "An error occurred while fetching users.",
            action: { label: "Retry", onClick: () => setRetryCount(0) },
          });
          setDebugInfo({
            error: error.message,
            response: error.response?.data,
          });
        }
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading) fetchUsers();
  }, [user, token, authLoading, page, searchTerm, roleFilter, retryCount]);

  const handleStatusUpdate = async (userId, status) => {
    try {
      ////console.log("Updating user status:", { userId, status });
      const data = await updateUserStatus(userId, status, token);
      setUsers(users.map((u) => (u._id === userId ? data.user : u)));
      toast.success(`User status updated to ${status}`, {
        action: { label: "Close", onClick: () => {} },
      });
    } catch (error) {
      console.error("Error updating user status:", error);
      toast.error("Failed to update user status", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    }
  };

  const handleDeleteUser = async () => {
    try {
      ////console.log("Deleting user:", userToDelete);
      await deleteUser(userToDelete, token);
      setUsers(users.filter((u) => u._id !== userToDelete));
      toast.success("User deleted successfully", {
        action: { label: "Close", onClick: () => {} },
      });
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    } finally {
      setDialogOpen(false);
      setUserToDelete(null);
    }
  };

  const openDeleteDialog = (userId) => {
    setUserToDelete(userId);
    setDialogOpen(true);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary text-lg font-medium">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Unauthorized
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <AdminSidebar />
      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
              User Management
            </h1>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="max-w-md rounded-lg border-gray-400 dark:border-gray-900"
            />
            <Select
              value={roleFilter}
              onValueChange={(value) => {
                setRoleFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[180px] rounded-lg border-gray-400 dark:border-gray-900">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="jobseeker">Job Seekers</SelectItem>
                <SelectItem value="employer">Employers</SelectItem>
                <SelectItem value="admin">Admins</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 overflow-x-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-gray-50 dark:bg-gray-900">
                <TableRow>
                  <TableHead className="text-gray-900 dark:text-white">
                    Name
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Email
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Role
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Status
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Joined
                  </TableHead>
                  <TableHead className="text-gray-900 dark:text-white">
                    Actions
                  </TableHead>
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
                    <TableCell className="text-gray-900 dark:text-white">
                      {u.name}
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white">
                      {u.email}
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white capitalize">
                      {u.role}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={u.status}
                        onValueChange={(status) =>
                          handleStatusUpdate(u._id, status)
                        }
                      >
                        <SelectTrigger className="w-[120px] rounded-lg border-gray-400 dark:border-gray-900">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="blocked">Blocked</SelectItem>
                          <SelectItem value="restricted">Restricted</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <ConfirmationDialog
                        open={dialogOpen && userToDelete === u._id}
                        onOpenChange={(open) => {
                          setDialogOpen(open);
                          if (!open) setUserToDelete(null);
                        }}
                        onConfirm={handleDeleteUser}
                        title="Delete User"
                        description={`Are you sure you want to delete ${u.name}? This action cannot be undone.`}
                        triggerButton={
                          <Button
                            variant="destructive"
                            size="sm"
                            className="bg-red-600 hover:bg-red-700 text-white"
                            onClick={() => openDeleteDialog(u._id)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </Button>
                        }
                      />
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
            {users.length === 0 && (
              <div className="text-center py-12">
                <Briefcase className="h-12 sm:h-16 w-12 sm:w-16 mx-auto text-gray-400 dark:text-gray-500" />
                <p className="mt-4 text-base sm:text-lg font-medium text-gray-900 dark:text-white">
                  No Users Found
                </p>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  There are no users matching your search or filter criteria.
                  Check debug info below or clear filters.
                </p>
              </div>
            )}
          </Card>
          <div className="flex justify-between items-center mt-6">
            <Button
              disabled={page === 1}
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              className="bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
            >
              Previous
            </Button>
            <span className="text-gray-600 dark:text-gray-300">
              Page {page} of {totalPages}
            </span>
            <Button
              disabled={page === totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
            >
              Next
            </Button>
          </div>
        </motion.div>
      </div>
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-50 rounded-t-xl">
        <nav className="flex justify-around p-2">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex flex-col items-center p-2 rounded-lg transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900"
                }`
              }
            >
              <link.icon className="h-5 w-5" />
              <span className="text-xs mt-1">{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default UserManagement;
