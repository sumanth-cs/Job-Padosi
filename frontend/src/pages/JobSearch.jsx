import { useState } from 'react';
import { motion } from 'framer-motion';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { toast } from '../components/ui/sonner';
import JobList from '../components/jobseeker/JobList';

// Job Search page with filters and pagination
function JobSearch() {
  const [filters, setFilters] = useState({
    keywords: '',
    location: '',
    jobType: 'all',
  });

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleJobTypeChange = (value) => {
    setFilters({ ...filters, jobType: value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // JobList component handles API call with filters
    toast({
      title: 'Search Applied',
      description: 'Jobs updated based on your filters.',
    });
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        <h1 className="text-3xl font-bold text-primary mb-6 text-center">
          Find Your Dream Job
        </h1>
        <form onSubmit={handleSearch} className="mb-8 grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="keywords">Keywords</Label>
            <Input
              id="keywords"
              name="keywords"
              value={filters.keywords}
              onChange={handleFilterChange}
              placeholder="e.g., Software Engineer"
            />
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
              placeholder="e.g., Remote"
            />
          </div>
          <div>
            <Label htmlFor="jobType">Job Type</Label>
            <Select onValueChange={handleJobTypeChange} defaultValue="all">
              <SelectTrigger>
                <SelectValue placeholder="Select job type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="full-time">Full-Time</SelectItem>
                <SelectItem value="part-time">Part-Time</SelectItem>
                <SelectItem value="contract">Contract</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="mt-6 sm:col-span-3">
            Search Jobs
          </Button>
        </form>
        <JobList filters={filters} />
      </motion.div>
    </div>
  );
}

export default JobSearch;