import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Eye } from 'lucide-react';

function ApplicationStatus({ applications }) {
  const validApplications = applications.filter(
    (app) => app.jobId && app.jobId.title && app.jobId.companyId && app.jobId.companyId.companyName
  );

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    viewed: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    shortlisted: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200',
    accepted: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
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
            <TableHead className="text-gray-900 dark:text-white">Job Title</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Company</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Status</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Applied On</TableHead>
            <TableHead className="text-gray-900 dark:text-white">Resume</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {validApplications.map((app) => (
            <motion.tr
              key={app._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
            >
              <TableCell className="text-gray-900 dark:text-white">{app.jobId.title}</TableCell>
              <TableCell className="text-gray-900 dark:text-white">{app.jobId.companyId.companyName}</TableCell>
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
            </motion.tr>
          ))}
        </TableBody>
      </Table>
      {validApplications.length === 0 && (
        <div className="text-center text-gray-600 dark:text-gray-300 mt-4">
          No applications found.
        </div>
      )}
    </motion.div>
  );
}

export default ApplicationStatus;