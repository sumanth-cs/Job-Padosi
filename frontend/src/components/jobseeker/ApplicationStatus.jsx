import { motion } from 'framer-motion';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';

function ApplicationStatus({ applications }) {
  // Filter out invalid applications
  const validApplications = applications.filter(
    (app) => app.jobId && app.jobId.title && app.jobId.companyId && app.jobId.companyId.companyName
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Job Title</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Applied On</TableHead>
            <TableHead>Resume</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {validApplications.map((app) => (
            <motion.tr
              key={app._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <TableCell>{app.jobId.title}</TableCell>
              <TableCell>{app.jobId.companyId.companyName}</TableCell>
              <TableCell className="capitalize">{app.status}</TableCell>
              <TableCell>{new Date(app.appliedAt).toLocaleDateString()}</TableCell>
              <TableCell>
                <a
                  href={app.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  View Resume
                </a>
              </TableCell>
            </motion.tr>
          ))}
        </TableBody>
      </Table>
      {validApplications.length === 0 && (
        <div className="text-center text-gray-600 mt-4">No applications found.</div>
      )}
    </motion.div>
  );
}

export default ApplicationStatus;