import { motion } from 'framer-motion';
import JobCard from '@/components/common/JobCard';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationNext } from '@/components/ui/pagination';
import { useState } from 'react';

const JobList = ({ jobs = [] }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const jobsPerPage = 10;
  const jobsArray = Array.isArray(jobs) ? jobs : [];
  const totalPages = Math.ceil(jobsArray.length / jobsPerPage);
  const currentJobs = jobsArray.slice(
    (currentPage - 1) * jobsPerPage,
    currentPage * jobsPerPage
  );

  if (jobsArray.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center py-12"
      >
        <h3 className="text-xl font-medium text-gray-900 dark:text-white">No jobs found</h3>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          Try adjusting your search filters to find more jobs
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {currentJobs.map((job, i) => (
          <JobCard key={job._id} job={job} index={i} />
        ))}
      </div>
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentPage((prev) => Math.max(prev - 1, 1));
                }}
                disabled={currentPage === 1}
                className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary"
              />
            </PaginationItem>
            {[...Array(totalPages)].map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentPage(i + 1);
                  }}
                  isActive={currentPage === i + 1}
                  className={`${
                    currentPage === i + 1
                      ? 'bg-primary text-white'
                      : 'text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary'
                  }`}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages));
                }}
                disabled={currentPage === totalPages}
                className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary"
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};

export default JobList;