import { useState, useEffect } from 'react';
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

const filtersConfig = {
  department: [
    { value: 'engineering-hardware', label: 'Engineering - Hardware & Networks' },
    { value: 'engineering-software', label: 'Engineering - Software & QA' },
    { value: 'it-security', label: 'IT & Information Security' },
    { value: 'sales', label: 'Sales & Business Development' },
  ],
  workMode: [
    { value: 'office', label: 'Work from Office' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'remote', label: 'Remote' },
    { value: 'temp-wfh', label: 'Temp. WFH due to Covid' },
  ],
  experience: [
    { value: 'any', label: 'Any' },
    { value: '0-2', label: '0-2 Years' },
    { value: '2-5', label: '2-5 Years' },
    { value: '5-10', label: '5-10 Years' },
    { value: '10+', label: '10+ Years' },
  ],
  location: [
    { value: 'Bengaluru', label: 'Bengaluru' },
    { value: 'Hyderabad', label: 'Hyderabad' },
    { value: 'Pune', label: 'Pune' },
    { value: 'Chennai', label: 'Chennai' },
  ],
  salary: [
    { value: '0-3', label: '0-3 Lakhs' },
    { value: '3-6', label: '3-6 Lakhs' },
    { value: '6-10', label: '6-10 Lakhs' },
    { value: '10-15', label: '10-15 Lakhs' },
  ],
  companyType: [
    { value: 'foreign-mnc', label: 'Foreign MNC' },
    { value: 'corporate', label: 'Corporate' },
    { value: 'indian-mnc', label: 'Indian MNC' },
    { value: 'startup', label: 'Startup' },
  ],
  roleCategory: [
    { value: 'software-development', label: 'Software Development' },
    { value: 'qa-testing', label: 'Quality Assurance and Testing' },
    { value: 'dba-datawarehousing', label: 'DBA / Data Warehousing' },
    { value: 'it-network', label: 'IT Network' },
  ],
  stipend: [
    { value: 'unpaid', label: 'Unpaid' },
    { value: '0-10k', label: '0-10k' },
    { value: '10k-20k', label: '10k-20k' },
    { value: '20k-30k', label: '20k-30k' },
  ],
  duration: [
    { value: '3-months', label: '3 Months' },
    { value: '4-months', label: '4 Months' },
    { value: '6-months', label: '6 Months' },
    { value: 'flexible', label: 'Flexible' },
  ],
  education: [
    { value: 'postgraduate', label: 'Any Postgraduate' },
    { value: 'mca', label: 'MCA' },
    { value: 'graduate', label: 'Any Graduate' },
    { value: 'btech', label: 'B.Tech/B.E.' },
  ],
  postedBy: [
    { value: 'company', label: 'Company Jobs' },
    { value: 'consultant', label: 'Consultant Jobs' },
  ],
  industry: [
    { value: 'it-services', label: 'IT Services & Consulting' },
    { value: 'banking', label: 'Banking' },
    { value: 'software-product', label: 'Software Product' },
    { value: 'financial-services', label: 'Financial Services' },
  ],
  topCompanies: [
    { value: 'accenture', label: 'Accenture' },
    { value: 'virtusa', label: 'Virtusa' },
    { value: 'infosys', label: 'Infosys' },
    { value: 'capgemini', label: 'Capgemini' },
  ],
};

const JobSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    query: searchParams.get('query') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || 'all',
    department: [],
    workMode: [],
    experience: [],
    salary: [],
    companyType: [],
    roleCategory: [],
    stipend: [],
    duration: [],
    education: [],
    postedBy: [],
    industry: [],
    topCompanies: [],
    page: parseInt(searchParams.get('page')) || 1,
  });
  const [showMore, setShowMore] = useState({});

  const { data, isLoading, error } = useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => searchJobs({
      keywords: filters.query,
      location: filters.location,
      jobType: filters.jobType !== 'all' ? filters.jobType : undefined,
      department: filters.department.length > 0 ? filters.department : undefined,
      workMode: filters.workMode.length > 0 ? filters.workMode : undefined,
      experience: filters.experience.length > 0 ? filters.experience : undefined,
      salary: filters.salary.length > 0 ? filters.salary : undefined,
      companyType: filters.companyType.length > 0 ? filters.companyType : undefined,
      roleCategory: filters.roleCategory.length > 0 ? filters.roleCategory : undefined,
      stipend: filters.stipend.length > 0 ? filters.stipend : undefined,
      duration: filters.duration.length > 0 ? filters.duration : undefined,
      education: filters.education.length > 0 ? filters.education : undefined,
      postedBy: filters.postedBy.length > 0 ? filters.postedBy : undefined,
      industry: filters.industry.length > 0 ? filters.industry : undefined,
      topCompanies: filters.topCompanies.length > 0 ? filters.topCompanies : undefined,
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
    Object.keys(filtersConfig).forEach((key) => {
      if (filters[key].length > 0) params.set(key, filters[key].join(','));
    });
    params.set('page', '1');
    setSearchParams(params);
    setFilters({ ...filters, page: 1 });
  };

  const handleCheckboxChange = (type, value, checked) => {
    setFilters((prev) => {
      const updatedArray = checked
        ? [...prev[type], value]
        : prev[type].filter((item) => item !== value);
      return { ...prev, [type]: updatedArray, page: 1 };
    });
  };

  const toggleShowMore = (filter) => {
    setShowMore((prev) => ({ ...prev, [filter]: !prev[filter] }));
  };

  useEffect(() => {
    if (error) {
      toast.error(error.message || 'Failed to load jobs.', {
        action: { label: 'Close', onClick: () => {} },
      });
    }
  }, [error]);

  const jobs = data?.jobs || [];
  const totalPages = data?.totalPages || 1;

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
                  placeholder="Enter skills, designation, or companies"
                  value={filters.query}
                  onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                />
              </div>
              <div className="sm:col-span-3">
                <Select
                  value={filters.experience}
                  onValueChange={(value) => setFilters({ ...filters, experience: [value] })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Experience" />
                  </SelectTrigger>
                  <SelectContent>
                    {filtersConfig.experience.map((exp) => (
                      <SelectItem key={exp.value} value={exp.value}>
                        {exp.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-3">
                <Input
                  placeholder="Enter Location"
                  value={filters.location}
                  onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                />
              </div>
              <div className="sm:col-span-1">
                <Button type="submit" className="w-full">
                  Search
                </Button>
              </div>
            </form>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {[
                { label: 'Remote', filter: 'workMode', value: 'remote' },
                { label: 'MNC', filter: 'companyType', value: 'foreign-mnc' },
                { label: 'Data Science', filter: 'department', value: 'data-science' },
                { label: 'Project Mgmt', filter: 'department', value: 'project-management' },
                { label: 'Engineering', filter: 'department', value: 'engineering-software' },
                { label: 'Analytics', filter: 'department', value: 'analytics' },
                { label: 'Banking & Finance', filter: 'industry', value: 'financial-services' },
                { label: 'Fortune 500', filter: 'companyType', value: 'fortune-500' },
                { label: 'HR', filter: 'department', value: 'hr' },
                { label: 'Sales', filter: 'department', value: 'sales' },
                { label: 'Marketing', filter: 'department', value: 'marketing' },
              ].map((tag, idx) => (
                <Button
                  key={idx}
                  variant="outline"
                  size="sm"
                  onClick={() => handleCheckboxChange(tag.filter, tag.value, true)}
                >
                  {tag.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>All Filters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {Object.entries(filtersConfig).map(([key, options]) => (
                    <div key={key}>
                      <h3 className="font-medium mb-2 capitalize">{key}</h3>
                      <div className="space-y-2">
                        {(showMore[key] ? options : options.slice(0, 4)).map((option) => (
                          <div key={option.value} className="flex items-center gap-2">
                            <Checkbox
                              id={`${key}-${option.value}`}
                              checked={filters[key].includes(option.value)}
                              onCheckedChange={(checked) => handleCheckboxChange(key, option.value, checked)}
                            />
                            <label htmlFor={`${key}-${option.value}`} className="text-sm">
                              {option.label}
                            </label>
                          </div>
                        ))}
                        {options.length > 4 && (
                          <Button
                            variant="link"
                            size="sm"
                            onClick={() => toggleShowMore(key)}
                            className="text-primary"
                          >
                            {showMore[key] ? 'View Less' : 'View More'}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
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