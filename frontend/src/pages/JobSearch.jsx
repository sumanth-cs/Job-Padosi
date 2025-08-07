import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationNext } from '@/components/ui/pagination';
import JobList from '@/components/jobseeker/JobList';
import { useQuery } from '@tanstack/react-query';
import { searchJobs } from '@/api/jobs';
import { toast } from '@/components/ui/sonner';

const JobSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    query: searchParams.get('query') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || 'all',
    jobTypes: [],
    experienceLevels: [],
    page: parseInt(searchParams.get('page')) || 1,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => searchJobs({
      keywords: filters.query,
      location: filters.location,
      jobType: filters.jobType !== 'all' ? filters.jobType : undefined,
      jobTypes: filters.jobTypes.length > 0 ? filters.jobTypes : undefined,
      experienceLevels: filters.experienceLevels.length > 0 ? filters.experienceLevels : undefined,
      page: filters.page,
      limit: 10,
    }),
    keepPreviousData: true,
    retry: 1,
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (filters.query) params.set('query', filters.query);
    if (filters.location) params.set('location', filters.location);
    if (filters.jobType !== 'all') params.set('jobType', filters.jobType);
    if (filters.jobTypes.length > 0) params.set('jobTypes', filters.jobTypes.join(','));
    if (filters.experienceLevels.length > 0) params.set('experienceLevels', filters.experienceLevels.join(','));
    params.set('page', '1');
    setSearchParams(params);
    setFilters({ ...filters, page: 1 });
  };

  const handleCheckboxChange = (type, value, checked) => {
    setFilters((prev) => {
      const updatedArray = checked
        ? [...prev[type], value]
        : prev[type].filter((item) => item !== value);
      return { ...prev, [type]: updatedArray };
    });
  };

  if (error) {
    toast.error(error.message || 'Failed to load jobs.', {
      action: { label: 'Close', onClick: () => {} },
    });
  }

  const jobs = data?.jobs || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="container py-8 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-2xl sm:text-3xl text-gray-900 dark:text-white">Find Your Dream Job</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <Input
                  placeholder="Job title, keywords, or company"
                  value={filters.query}
                  onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                  className="rounded-lg border-gray-200 dark:border-gray-700"
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  placeholder="Location (e.g., New York)"
                  value={filters.location}
                  onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                  className="rounded-lg border-gray-200 dark:border-gray-700"
                />
              </div>
              <div className="sm:col-span-2">
                <Select
                  value={filters.jobType}
                  onValueChange={(value) => setFilters({ ...filters, jobType: value })}
                >
                  <SelectTrigger className="rounded-lg border-gray-200 dark:border-gray-700">
                    <SelectValue placeholder="Job Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-1">
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white rounded-lg">
                  Search
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="lg:col-span-1">
            <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl text-gray-900 dark:text-white">Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-medium mb-2 text-gray-900 dark:text-white">Job Type</h3>
                  <div className="space-y-2">
                    {['full-time', 'part-time', 'contract', 'remote'].map((type) => (
                      <div key={type} className="flex items-center gap-2">
                        <Checkbox
                          id={type}
                          checked={filters.jobTypes.includes(type)}
                          onCheckedChange={(checked) => handleCheckboxChange('jobTypes', type, checked)}
                        />
                        <label htmlFor={type} className="text-sm capitalize text-gray-600 dark:text-gray-300">
                          {type}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-medium mb-2 text-gray-900 dark:text-white">Experience Level</h3>
                  <div className="space-y-2">
                    {['entry', 'mid', 'senior', 'executive'].map((level) => (
                      <div key={level} className="flex items-center gap-2">
                        <Checkbox
                          id={level}
                          checked={filters.experienceLevels.includes(level)}
                          onCheckedChange={(checked) => handleCheckboxChange('experienceLevels', level, checked)}
                        />
                        <label htmlFor={level} className="text-sm capitalize text-gray-600 dark:text-gray-300">
                          {level}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="space-y-4 sm:space-y-6">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : (
              <>
                <JobList jobs={jobs} />
                {totalPages > 1 && (
                  <Pagination className="mt-6">
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            if (filters.page > 1) {
                              setFilters({ ...filters, page: filters.page - 1 });
                              setSearchParams({ ...filters, page: filters.page - 1 });
                            }
                          }}
                          disabled={filters.page === 1}
                          className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary"
                        />
                      </PaginationItem>
                      {[...Array(totalPages)].map((_, i) => (
                        <PaginationItem key={i}>
                          <PaginationLink
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              setFilters({ ...filters, page: i + 1 });
                              setSearchParams({ ...filters, page: i + 1 });
                            }}
                            isActive={filters.page === i + 1}
                            className={`${
                              filters.page === i + 1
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
                            if (filters.page < totalPages) {
                              setFilters({ ...filters, page: filters.page + 1 });
                              setSearchParams({ ...filters, page: filters.page + 1 });
                            }
                          }}
                          disabled={filters.page === totalPages}
                          className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary"
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default JobSearch;