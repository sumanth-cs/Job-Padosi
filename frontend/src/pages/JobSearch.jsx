// frontend/src/pages/JobSearch.jsx
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import JobList from '@/components/jobseeker/JobList';
import { useQuery } from '@tanstack/react-query';
import { searchJobs } from '@/api/jobs';

const JobSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    query: searchParams.get('query') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || 'all',
  });

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => searchJobs(filters),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (filters.query) params.set('query', filters.query);
    if (filters.location) params.set('location', filters.location);
    if (filters.jobType !== 'all') params.set('jobType', filters.jobType);
    setSearchParams(params);
  };

  return (
    <div className="container py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Find Your Dream Job</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <Input
                  placeholder="Job title, keywords"
                  value={filters.query}
                  onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  placeholder="Location"
                  value={filters.location}
                  onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Select
                  value={filters.jobType}
                  onValueChange={(value) => setFilters({ ...filters, jobType: value })}
                >
                  <SelectTrigger>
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
                <Button type="submit" className="w-full">
                  Search
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Filters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-2">Job Type</h3>
                    <div className="space-y-2">
                      {['Full-time', 'Part-time', 'Contract', 'Remote'].map((type) => (
                        <div key={type} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={type.toLowerCase()}
                            className="h-4 w-4 rounded border-primary text-primary focus:ring-primary"
                          />
                          <label htmlFor={type.toLowerCase()} className="text-sm">
                            {type}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium mb-2">Experience Level</h3>
                    <div className="space-y-2">
                      {['Entry', 'Mid', 'Senior', 'Executive'].map((level) => (
                        <div key={level} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={level.toLowerCase()}
                            className="h-4 w-4 rounded border-primary text-primary focus:ring-primary"
                          />
                          <label htmlFor={level.toLowerCase()} className="text-sm">
                            {level}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-32 bg-secondary/20 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : (
              <JobList jobs={jobs || []} />
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default JobSearch;