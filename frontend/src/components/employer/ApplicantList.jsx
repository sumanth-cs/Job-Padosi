import { useState } from "react";
import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { toast } from "../ui/sonner";
import { updateApplicationStatus } from "../../api/applications";
import { useAuth } from "../../hooks/useAuth";

// ApplicantList component for employers to manage applications
function ApplicantList({ applications }) {
  const { token } = useAuth();
  const [localApplications, setLocalApplications] = useState(applications);

  const handleStatusUpdate = async (applicationId, status) => {
    try {
      const updatedApp = await updateApplicationStatus(
        applicationId,
        { status },
        token
      );
      setLocalApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId
            ? { ...app, status: updatedApp.application.status }
            : app
        )
      );
      toast.success("Status Updated", {
        action: { label: "Close", onClick: () => {} },
      });
    } catch (error) {
      toast.error("Failed to update application status", {
        action: { label: "Close", onClick: () => {} },
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Applicant</TableHead>
            <TableHead>Job Title</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Applied On</TableHead>
            <TableHead>Resume</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {localApplications.map((app) => (
            <motion.tr
              key={app._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <TableCell>{app.applicantId.name}</TableCell>
              <TableCell>{app.jobId.title}</TableCell>
              <TableCell className="capitalize">{app.status}</TableCell>
              <TableCell>
                {new Date(app.appliedAt).toLocaleDateString()}
              </TableCell>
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
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">Update Status</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {[
                      "pending",
                      "viewed",
                      "shortlisted",
                      "rejected",
                      "accepted",
                    ].map((status) => (
                      <DropdownMenuItem
                        key={status}
                        onClick={() => handleStatusUpdate(app._id, status)}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </motion.tr>
          ))}
        </TableBody>
      </Table>
      {localApplications.length === 0 && (
        <div className="text-center text-gray-600 mt-4">
          No applications found.
        </div>
      )}
    </motion.div>
  );
}

export default ApplicantList;
