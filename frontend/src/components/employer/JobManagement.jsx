// frontend/src/components/employer/JobManagement.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../ui/table';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Link } from 'react-router-dom';
import { toast } from '../ui/sonner';
import { useAuth } from '../../hooks/useAuth';
import { getEmployerJobs, deleteJob } from '../../api/jobs';
import { 
  Eye, 
  Edit, 
  Trash2, 
  Plus, 
  Calendar,
  MapPin,
  IndianRupee,
  Users,
  FileText,
  MoreHorizontal
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function JobManagement() {
  const { user, token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await getEmployerJobs(token);
      setJobs(data.jobs || []);
    } catch (error) {
      toast.error('Failed to load jobs', {
        description: error.message || 'An error occurred while fetching jobs.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) {
      return;
    }

    try {
      await deleteJob(jobId, token);
      setJobs(jobs.filter(job => job._id !== jobId));
      toast.success('Job deleted successfully');
    } catch (error) {
      toast.error('Failed to delete job', {
        description: error.message || 'An error occurred while deleting the job.',
      });
      console.error('Delete job error:', error);
    }
  };

  const getStatusBadge = (job) => {
    if (!job.approved) {
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 text-xs">Pending</Badge>;
    }
    
    const now = new Date();
    const expiresAt = new Date(job.expiresAt);
    
    if (expiresAt < now) {
      return <Badge variant="secondary" className="bg-gray-100 text-gray-800 text-xs">Expired</Badge>;
    }
    
    return <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">Active</Badge>;
  };

  const formatSalary = (salary) => {
    return `₹${(salary / 100000).toFixed(1)} LPA`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  useEffect(() => {
    if (user && user.role === 'employer') {
      fetchJobs();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="container py-4 md:py-8 px-3 sm:px-4"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">My Job Postings</h1>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mt-1 md:mt-2">
            Manage all your job listings in one place
          </p>
        </div>
        <Button asChild className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
          <Link to="/post-job" className="flex items-center gap-2 justify-center">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Post New Job</span>
            <span className="sm:hidden">New Job</span>
          </Link>
        </Button>
      </div>

      {jobs.length === 0 ? (
        <Card className="text-center py-8 md:py-12">
          <CardContent className="p-4 md:p-6">
            <FileText className="h-12 w-12 md:h-16 md:w-16 text-gray-300 mx-auto mb-3 md:mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No jobs posted yet
            </h3>
            <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mb-4">
              Start by posting your first job to attract talented candidates
            </p>
            <Button asChild className="w-full sm:w-auto">
              <Link to="/post-job">Post Your First Job</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden md:block">
              <Table>
                <TableHeader className="bg-gray-50 dark:bg-gray-800">
                  <TableRow>
                    <TableHead className="font-semibold text-gray-900 dark:text-white">Job Title</TableHead>
                    <TableHead className="font-semibold text-gray-900 dark:text-white">Location</TableHead>
                    <TableHead className="font-semibold text-gray-900 dark:text-white">Salary</TableHead>
                    <TableHead className="font-semibold text-gray-900 dark:text-white">Applications</TableHead>
                    <TableHead className="font-semibold text-gray-900 dark:text-white">Posted Date</TableHead>
                    <TableHead className="font-semibold text-gray-900 dark:text-white">Status</TableHead>
                    <TableHead className="font-semibold text-gray-900 dark:text-white text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.map((job) => (
                    <motion.tr
                      key={job._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <TableCell>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {job.title}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                            {job.jobType} • {job.workMode?.join(', ')}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                          <MapPin className="h-4 w-4" />
                          {job.location}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 font-medium">
                          <IndianRupee className="h-4 w-4" />
                          {formatSalary(job.salary)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                          <Users className="h-4 w-4" />
                          {job.applicationCount || 0}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                          <Calendar className="h-4 w-4" />
                          {formatDate(job.postedAt)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(job)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0"
                            title="View Job"
                          >
                            <Link to={`/jobs/${job._id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0"
                            title="Edit Job"
                          >
                            <Link to={`/jobs/edit/${job._id}`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => handleDelete(job._id)}
                            title="Delete Job"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden">
              {jobs.map((job) => (
                <motion.div
                  key={job._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="border-b border-gray-100 dark:border-gray-800 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white text-base">
                        {job.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                        {job.jobType} • {job.workMode?.join(', ')}
                      </p>
                    </div>
                    <div className="ml-2">
                      {getStatusBadge(job)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                      <MapPin className="h-3 w-3" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-medium">
                      <IndianRupee className="h-3 w-3" />
                      <span>{formatSalary(job.salary)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                      <Users className="h-3 w-3" />
                      <span>{job.applicationCount || 0} apps</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(job.postedAt)}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex gap-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-xs"
                      >
                        <Link to={`/jobs/${job._id}`}>
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Link>
                      </Button>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-xs"
                      >
                        <Link to={`/jobs/edit/${job._id}`}>
                          <Edit className="h-3 w-3 mr-1" />
                          Edit
                        </Link>
                      </Button>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => handleDelete(job._id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Job
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Stats Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mt-6 md:mt-8">
            <Card className="col-span-1">
              <CardHeader className="pb-2 p-4 md:p-6">
                <CardTitle className="text-xs md:text-sm font-medium">Total Jobs</CardTitle>
              </CardHeader>
              <CardContent className="p-4 md:p-6 pt-0">
                <div className="text-xl md:text-2xl font-bold">{jobs.length}</div>
              </CardContent>
            </Card>
            <Card className="col-span-1">
              <CardHeader className="pb-2 p-4 md:p-6">
                <CardTitle className="text-xs md:text-sm font-medium">Active Jobs</CardTitle>
              </CardHeader>
              <CardContent className="p-4 md:p-6 pt-0">
                <div className="text-xl md:text-2xl font-bold text-green-600">
                  {jobs.filter(job => job.approved && new Date(job.expiresAt) > new Date()).length}
                </div>
              </CardContent>
            </Card>
            <Card className="col-span-1">
              <CardHeader className="pb-2 p-4 md:p-6">
                <CardTitle className="text-xs md:text-sm font-medium">Pending</CardTitle>
              </CardHeader>
              <CardContent className="p-4 md:p-6 pt-0">
                <div className="text-xl md:text-2xl font-bold text-yellow-600">
                  {jobs.filter(job => !job.approved).length}
                </div>
              </CardContent>
            </Card>
            <Card className="col-span-1">
              <CardHeader className="pb-2 p-4 md:p-6">
                <CardTitle className="text-xs md:text-sm font-medium">Expired</CardTitle>
              </CardHeader>
              <CardContent className="p-4 md:p-6 pt-0">
                <div className="text-xl md:text-2xl font-bold text-gray-600">
                  {jobs.filter(job => new Date(job.expiresAt) < new Date()).length}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </motion.div>
  );
}

export default JobManagement;