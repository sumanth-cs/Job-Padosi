import { useEffect, useState } from 'react';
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
    { value: 'it-security', label: 'IT & Information Security' },
    { value: 'sales', label: 'Sales & Business Development' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'data-science', label: 'Data Science' },
    { value: 'hr', label: 'Human Resources' },
    { value: 'engineering-software', label: 'Software Engineering' },
    { value: 'retail-sales', label: 'Retail & Sales' },
    { value: 'telecalling-bpo', label: 'Telecalling & BPO' },
    { value: 'delivery-logistics', label: 'Delivery & Logistics' },
    { value: 'hospitality-hotel', label: 'Hospitality & Hotel' },
    { value: 'office-assistant', label: 'Office Assistant Roles' },
    { value: 'house-help', label: 'House Help & Domestic Workers' },
    { value: 'small-business', label: 'Small Business Staffing' },
    { value: 'internships-entry', label: 'Internships & Entry-level' },
  ],
  workMode: [
    { value: 'office', label: 'Work from Office' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'remote', label: 'Remote' },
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
    { value: 'Delhi', label: 'Delhi' },
    { value: 'Mumbai', label: 'Mumbai' },
  ],
  salary: [
    { value: '0-3', label: '0-3 Lakhs' },
    { value: '3-6', label: '3-6 Lakhs' },
    { value: '6-10', label: '6-10 Lakhs' },
    { value: '10-15', label: '10-15 Lakhs' },
    { value: '15+', label: '15+ Lakhs' },
  ],
  companyType: [
    { value: 'foreign-mnc', label: 'Foreign MNC' },
    { value: 'corporate', label: 'Corporate' },
    { value: 'indian-mnc', label: 'Indian MNC' },
    { value: 'startup', label: 'Startup' },
    { value: 'fortune-500', label: 'Fortune 500' },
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
    { value: '30k+', label: '30k+' },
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
    { value: 'retail-sales', label: 'Retail & Sales' },
    { value: 'telecalling-bpo', label: 'Telecalling & BPO' },
    { value: 'delivery-logistics', label: 'Delivery & Logistics' },
    { value: 'hospitality-hotel', label: 'Hospitality & Hotel' },
  ],
  topCompanies: [
    { value: 'accenture', label: 'Accenture' },
    { value: 'virtusa', label: 'Virtusa' },
    { value: 'infosys', label: 'Infosys' },
    { value: 'capgemini', label: 'Capgemini' },
  ],
  keywords: [
    { value: 'Software Engineer', label: 'Software Engineer' },
    { value: 'Data Scientist', label: 'Data Scientist' },
    { value: 'Product Manager', label: 'Product Manager' },
    { value: 'Marketing', label: 'Marketing' },
    { value: 'Sales', label: 'Sales' },
    { value: 'Human Resources', label: 'Human Resources' },
    { value: 'Internship', label: 'Internship' },
    { value: 'Software Development Intern', label: 'Software Development Intern' },
    { value: 'Data Science Intern', label: 'Data Science Intern' },
    { value: 'Marketing Intern', label: 'Marketing Intern' },
  ],
};

const JobSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    query: searchParams.get('query') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || 'all',
    department: searchParams.get('department')?.split(',').filter(Boolean) || [],
    workMode: searchParams.get('workMode')?.split(',').filter(Boolean) || [],
    experience: searchParams.get('experience')?.split(',').filter(Boolean) || [],
    salary: searchParams.get('salary')?.split(',').filter(Boolean) || [],
    companyType: searchParams.get('companyType')?.split(',').filter(Boolean) || [],
    roleCategory: searchParams.get('roleCategory')?.split(',').filter(Boolean) || [],
    stipend: searchParams.get('stipend')?.split(',').filter(Boolean) || [],
    duration: searchParams.get('duration')?.split(',').filter(Boolean) || [],
    education: searchParams.get('education')?.split(',').filter(Boolean) || [],
    postedBy: searchParams.get('postedBy')?.split(',').filter(Boolean) || [],
    industry: searchParams.get('industry')?.split(',').filter(Boolean) || [],
    topCompanies: searchParams.get('topCompanies')?.split(',').filter(Boolean) || [],
    page: parseInt(searchParams.get('page')) || 1,
  });
  const [showMore, setShowMore] = useState({});

  const { data, isLoading, error } = useQuery({
    queryKey: ['jobs', filters],
    queryFn: () =>
      searchJobs({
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
      if (Array.isArray(filters[key]) && filters[key].length > 0) {
        params.set(key, filters[key].join(','));
      }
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
    const params = new URLSearchParams();
    if (filters.query) params.set('query', filters.query);
    if (filters.location) params.set('location', filters.location);
    if (filters.jobType !== 'all') params.set('jobType', filters.jobType);
    Object.keys(filtersConfig).forEach((key) => {
      if (Array.isArray(filters[key]) && filters[key].length > 0) {
        params.set(key, filters[key].join(','));
      }
    });
    params.set('page', filters.page.toString());
    setSearchParams(params);
  }, [filters, setSearchParams]);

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
        <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-2xl text-gray-900 dark:text-white">Find Your Dream Job</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <Input
                  placeholder="Job title, keywords, or company"
                  value={filters.query}
                  onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                  className="rounded-lg border-gray-200 dark:border-gray-700"
                  list="keywords-suggestions"
                />
                <datalist id="keywords-suggestions">
                  {filtersConfig.keywords.map((keyword) => (
                    <option key={keyword.value} value={keyword.label} />
                  ))}
                </datalist>
              </div>
              <div className="sm:col-span-4">
                <Input
                  placeholder="Location (e.g., Delhi)"
                  value={filters.location}
                  onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                  className="rounded-lg border-gray-200 dark:border-gray-700"
                  list="location-suggestions"
                />
                <datalist id="location-suggestions">
                  {filtersConfig.location.map((loc) => (
                    <option key={loc.value} value={loc.value} />
                  ))}
                </datalist>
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
                    {/* <SelectItem value="contract">Contract</SelectItem> */}
                    <SelectItem value="internship">Internship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-1">
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white rounded-lg">
                  Search
                </Button>
              </div>
            </form>
            {/* <div className="mt-6 flex flex-wrap justify-center gap-2 sm:gap-3">
              {[
                { label: 'Remote', filter: 'workMode', value: 'remote' },
                { label: 'MNC', filter: 'companyType', value: 'foreign-mnc' },
                { label: 'Data Science', filter: 'department', value: 'data-science' },
                { label: 'Engineering', filter: 'department', value: 'engineering-software' },
                { label: 'Analytics', filter: 'department', value: 'analytics' },
                { label: 'Marketing', filter: 'department', value: 'marketing' },
                { label: 'Banking & Finance', filter: 'industry', value: 'financial-services' },
                { label: 'Fortune 500', filter: 'companyType', value: 'fortune-500' },
                { label: 'Internship', filter: 'jobType', value: 'internship' },
              ].map((tag, idx) => (
                <Button
                  key={idx}
                  variant="outline"
                  size="sm"
                  onClick={() => handleCheckboxChange(tag.filter, tag.value, true)}
                  className="border-primary text-primary hover:bg-primary/10 rounded-lg"
                >
                  {tag.label}
                </Button>
              ))}
            </div> */}
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="lg:col-span-1">
            <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl text-gray-900 dark:text-white">Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {['department', 'workMode', 'experience', 'salary', 'companyType'].map((key) => (
                  <div key={key}>
                    <h3 className="font-medium mb-2 text-gray-900 dark:text-white capitalize">{key}</h3>
                    <div className="space-y-2">
                      {(showMore[key] ? filtersConfig[key] : filtersConfig[key].slice(0, 4)).map((option) => (
                        <div key={option.value} className="flex items-center gap-2">
                          <Checkbox
                            id={`${key}-${option.value}`}
                            checked={filters[key].includes(option.value)}
                            onCheckedChange={(checked) => handleCheckboxChange(key, option.value, checked)}
                          />
                          <label htmlFor={`${key}-${option.value}`} className="text-sm text-gray-600 dark:text-gray-300">
                            {option.label}
                          </label>
                        </div>
                      ))}
                      {filtersConfig[key].length > 4 && (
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