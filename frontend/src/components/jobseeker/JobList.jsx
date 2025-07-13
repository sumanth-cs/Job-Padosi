import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Pagination } from '../ui/pagination';
import JobCard from '../common/JobCard';
import { searchJobs } from '../../api/jobs';
import { toast } from '../ui/sonner';

// JobList component with pagination and filters
function JobList({ filters }) {
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const jobsPerPage = 10;

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        // Create query object, excluding jobType if it's 'all'
        const queryParams = {
          ...(filters.keywords && { query: filters.keywords }),
          ...(filters.location && { location: filters.location }),
          ...(filters.jobType && filters.jobType !== 'all' && { jobType: filters.jobType }),
          page,
          limit: jobsPerPage,
        };
        const query = new URLSearchParams(queryParams).toString();
        const data = await searchJobs(query);
        setJobs(data.jobs);
        setTotalPages(Math.ceil(data.total / jobsPerPage) || 1);
      } catch (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load jobs.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [filters, page]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  if (loading) {
    return <div className="text-center">Loading jobs...</div>;
  }

  if (jobs.length === 0) {
    return <div className="text-center text-gray-600">No jobs found.</div>;
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => (
          <motion.div
            key={job._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <JobCard job={job} />
          </motion.div>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Pagination
          totalPages={totalPages}
          currentPage={page}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}

export default JobList;