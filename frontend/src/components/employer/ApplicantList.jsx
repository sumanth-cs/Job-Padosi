import { useState } from 'react';
import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { toast } from '@/components/ui/sonner';
import { updateApplicationStatus } from '@/api/applications';
import { useAuth } from '@/hooks/useAuth';
import { Eye, MessageSquare } from 'lucide-react';

function ApplicantList({ applications }) {
  const { token } = useAuth();
  const [localApplications, setLocalApplications] = useState(
    applications.filter(
      (app) => app.applicantId && app.jobId && app.jobId.title && app.applicantId.name
    )
  );

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    viewed: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    shortlisted: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200',
    accepted: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  };

  const handleStatusUpdate = async (applicationId, status) => {
    try {
      const updatedApp = await updateApplicationStatus(applicationId, { status }, token);
      setLocalApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId
            ? { ...app, status: updatedApp.application.status }
            : app
        )
      );
      // toast.success(`Status updated to ${status}`, {
      //   action: { label: 'Close', onClick: () => {} },
      // });
    } catch (error) {
      // toast.error('Failed to update application status', {
      //   description: error.message || 'An error occurred.',
      //   action: { label: 'Close', onClick: () => {} },
      // });
      console.error('Status update error:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Table>
        <TableHeader className="sticky top-0 bg-gray-50 dark:bg-gray-900">
          <TableRow>
            <TableHead className="text-gray-900 dark:text-white">Applicant</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Job Title</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Status</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Applied On</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Resume</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {localApplications.map((app) => (
            <motion.tr
              key={app._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
            >
              <TableCell className="text-gray-900 dark:text-white">{app.applicantId.name}</TableCell>
              <TableCell className="text-gray-900 dark:text-white">{app.jobId.title}</TableCell>
              <TableCell>
                <Badge className={`capitalize ${statusColors[app.status]}`}>
                  {app.status}
                </Badge>
              </TableCell>
              <TableCell className="text-gray-600 dark:text-gray-300">{new Date(app.appliedAt).toLocaleDateString()}</TableCell>
              <TableCell>
                <a
                  href={app.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary/80 flex items-center gap-1"
                >
                  <Eye className="h-4 w-4" /> View Resume
                </a>
              </TableCell>
              <TableCell className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-primary text-primary hover:bg-primary/10 rounded-lg"
                    >
                      Update Status
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {['pending', 'viewed', 'shortlisted', 'rejected', 'accepted'].map((status) => (
                      <DropdownMenuItem
                        key={status}
                        onClick={() => handleStatusUpdate(app._id, status)}
                        className="capitalize"
                      >
                        {status}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="border-teal-500 text-teal-500 hover:bg-teal-500/10 rounded-lg"
                >
                  <Link to={`/messages?userId=${app.applicantId._id}`} className="flex items-center gap-1">
                    <MessageSquare className="h-4 w-4" /> Message
                  </Link>
                </Button>
              </TableCell>
            </motion.tr>
          ))}
        </TableBody>
      </Table>
      {localApplications.length === 0 && (
        <div className="text-center text-gray-600 dark:text-gray-300 mt-4">
          No applications found.
        </div>
      )}
    </motion.div>
  );
}

export default ApplicantList;