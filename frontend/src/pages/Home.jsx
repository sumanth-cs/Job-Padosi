import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import FeaturedJobs from '@/components/home/FeaturedJobs';
import CareerTips from '@/components/home/CareerTips';
import { useQuery } from '@tanstack/react-query';
import { getFeaturedJobs, searchJobs } from '@/api/jobs';
import { toast } from '@/components/ui/sonner';
import { Link } from 'react-router-dom';
import banner from '@/assets/Banner1.jpg';

const filtersConfig = {
  location: [
    { value: 'Bengaluru', label: 'Bengaluru' },
    { value: 'Hyderabad', label: 'Hyderabad' },
    { value: 'Pune', label: 'Pune' },
    { value: 'Chennai', label: 'Chennai' },
    { value: 'Delhi', label: 'Delhi' },
    { value: 'Mumbai', label: 'Mumbai' },
  ],
};

const TopCompanies = () => {
  const { data: jobs, isLoading } = useQuery({
    queryKey: ['top-companies'],
    queryFn: getFeaturedJobs,
    onError: (error) => {
      toast.error('Failed to load top companies', {
        description: error.message || 'An error occurred while fetching companies.',
        action: { label: 'Close', onClick: () => {} },
      });
    },
  });
  const companies = Array.from(
    new Set(
      jobs?.map(job => ({
        _id: job.companyId?._id,
        companyName: job.companyId?.companyName,
        companyLogoUrl: job.companyId?.companyLogoUrl,
        industry: job.companyId?.industry,
        size: job.companyId?.size,
        website: job.companyId?.website,
      }))
    )
  )
    .filter(company => company && company._id && company.companyName)
    .slice(0, 6);
  return (
    <section className="py-8 sm:py-12 bg-background">
      <div className="container px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-0">Top Companies Hiring Now</h2>
            <Button asChild variant="link" className="text-black dark:text-white">
              <Link to="/companies">View All Companies</Link>
            </Button>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-24 sm:h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : companies.length === 0 ? (
            <div className="text-center text-gray-600 dark:text-gray-300">
              No companies available. Check back later!
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
              {companies.map((company, i) => (
                <Card
                  key={i}
                  className="border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-shadow duration-300 bg-white dark:bg-gray-800"
                >
                  <CardContent className="p-4 flex flex-col items-center">
                    {company.companyLogoUrl ? (
                      <img
                        src={company.companyLogoUrl}
                        alt={`${company.companyName} logo`}
                        className="h-10 w-10 sm:h-12 sm:w-12 lg:h-14 lg:w-14 rounded-md object-contain border border-gray-200 dark:border-gray-600"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      className="h-10 w-10 sm:h-12 sm:w-12 lg:h-14 lg:w-14 rounded-md bg-primary/10 flex items-center justify-center text-primary font-medium text-base sm:text-lg"
                      style={{ display: company.companyLogoUrl ? 'none' : 'flex' }}
                    >
                      {company.companyName?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <p className="mt-2 text-xs sm:text-sm font-medium text-center text-gray-900 dark:text-white line-clamp-1">
                      {company.companyName}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-300">{company.industry}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    query: searchParams.get('query') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || 'all',
  });

  const industries = [
    { label: 'IT & Non-IT Sectors', filter: 'industry', value: 'it-non-it' },
    { label: 'Retail & Sales', filter: 'industry', value: 'retail-sales' },
    { label: 'Telecalling & BPO', filter: 'industry', value: 'telecalling-bpo' },
    { label: 'Delivery & Logistics', filter: 'industry', value: 'delivery-logistics' },
    { label: 'Hospitality & Hotel', filter: 'industry', value: 'hospitality-hotel' },
    { label: 'Office Assistant Roles', filter: 'industry', value: 'office-assistant' },
    { label: 'House Help & Domestic Workers', filter: 'industry', value: 'house-help' },
    { label: 'Small Business Staffing', filter: 'industry', value: 'small-business' },
    { label: 'Internships & Entry-level', filter: 'industry', value: 'internships-entry' },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (filters.query) params.set('query', filters.query);
    if (filters.location) params.set('location', filters.location);
    if (filters.jobType !== 'all') params.set('jobType', filters.jobType);
    navigate(`/jobs?${params.toString()}`);
  };

  const handleTagClick = (tag) => {
    const query = new URLSearchParams();
    if (filters.query.trim()) query.set('query', filters.query.trim());
    if (filters.location.trim()) query.set('location', filters.location.trim());
    if (filters.jobType !== 'all') query.set('jobType', filters.jobType);
    query.set(tag.filter, tag.value);
    navigate(`/jobs?${query.toString()}`);
  };

  return (
    <div className="flex flex-col">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <section className="py-8 sm:py-10 bg-background">
          <div className="container px-4 sm:px-6 lg:px-8">
            <img
              src={banner}
              alt="Job Padosi Banner"
              className="w-full h-40 sm:h-48 lg:h-64 object-cover rounded-xl shadow-md mb-6 sm:mb-8"
            />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center mb-4 text-gray-900 dark:text-white">
                Find Your Dream Job
              </h1>
              <p className="text-center text-gray-600 dark:text-gray-300 mb-6 sm:mb-8 text-sm sm:text-base">
                Search thousands of jobs from top companies
              </p>
              <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
                <CardHeader>
                  <CardTitle className="text-xl sm:text-2xl text-gray-900 dark:text-white">Job Search</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSearch} className="grid gap-4 grid-cols-1 sm:grid-cols-12">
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
                </CardContent>
              </Card>
              <div className="mt-6 sm:mt-8 flex flex-wrap justify-center gap-2 sm:gap-3">
                {industries.map((industry) => (
                  <Button
                    key={industry.value}
                    variant="outline"
                    size="sm"
                    onClick={() => handleTagClick(industry)}
                    className="text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-primary hover:text-white"
                  >
                    {industry.label}
                  </Button>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
        <FeaturedJobs />
        <TopCompanies />
        <CareerTips />
      </motion.div>
    </div>
  );
};

export default Home;