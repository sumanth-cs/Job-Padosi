import { motion } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { toast } from '@/components/ui/sonner';
import { apiRequest } from '@/utils/apiHelpers';
import LatestJobs from '@/components/home/LatestJobs';
import CareerTips from '@/components/home/CareerTips';
import { useState } from 'react';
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

const TopCompanies = () => {
  const { data: companiesData, isLoading } = useQuery({
    queryKey: ['companies'],
    queryFn: () => apiRequest({
      method: 'GET',
      url: 'companies?limit=12&tags=top,featured,sponsored',
    }),
    onError: (error) => {
      toast.error('Failed to load top companies', {
        description: error.message || 'An error occurred while fetching companies.',
        action: { label: 'Close', onClick: () => {} },
      });
    },
  });
  
  const companies = companiesData?.companies || [];
  
  // Function to handle website click (prevents event bubbling)
  const handleWebsiteClick = (e, website) => {
    e.stopPropagation(); // Prevent the card click from firing
    window.open(website, '_blank', 'noopener,noreferrer');
  };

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
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-0">
              Top Companies Hiring Now
            </h2>
            <Button asChild variant="link" className="text-primary dark:text-white">
              <Link to="/companies">View All Companies</Link>
            </Button>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : companies.length === 0 ? (
            <div className="text-center text-gray-600 dark:text-gray-300">
              No companies available. Check back later!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {companies.map((company, i) => (
                // FIXED: Remove Link wrapper and handle navigation with onClick
                <div 
                  key={company._id}
                  onClick={() => window.location.href = `/companies/${company._id}`}
                  className="cursor-pointer"
                >
                  <Card className="border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-shadow duration-300 bg-white dark:bg-gray-800 h-full">
                    <CardContent className="p-4 flex flex-col items-start h-full">
                      <div className="flex items-center gap-4 mb-2">
                        {company.companyLogoUrl ? (
                          <img
                            src={company.companyLogoUrl}
                            alt={`${company.companyName} logo`}
                            className="h-12 w-12 sm:h-14 sm:w-14 rounded-md object-contain border border-gray-200 dark:border-gray-600"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div
                          className="h-12 w-12 sm:h-14 sm:w-14 rounded-md bg-primary/10 flex items-center justify-center text-primary font-medium text-lg sm:text-xl"
                          style={{ display: company.companyLogoUrl ? 'none' : 'flex' }}
                        >
                          {company.companyName?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <div>
                          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white line-clamp-1">
                            {company.companyName}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{company.industry}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2 line-clamp-2 flex-grow">
                        {company.description || 'No description available.'}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-2">
                        <span>{company.size || 'Not specified'}</span>
                      </div>
                      {company.website && (
                        // FIXED: Use Button instead of <a> tag
                        <Button
                          variant="link"
                          className="text-primary hover:underline text-sm p-0 h-auto"
                          onClick={(e) => handleWebsiteClick(e, company.website)}
                        >
                          {company.website.replace(/^https?:\/\/(www\.)?/, '')}
                        </Button>
                      )}
                      <div className="mt-2 flex flex-wrap gap-2">
                        {company.tags?.slice(0, 3).map((tag, j) => (
                          <Badge key={j} variant="secondary" className="bg-primary/10 text-primary px-2 py-0.5 text-xs capitalize">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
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
    <div className="flex flex-col min-h-screen">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <section className="py-8 sm:py-12 bg-background">
          <div className="container px-4 sm:px-6 lg:px-8">
            <img
              src={banner}
              alt="Job Padosi Banner"
              className="w-full h-48 sm:h-64 lg:h-80 object-cover rounded-xl shadow-md mb-8"
            />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center mb-4 text-gray-900 dark:text-white">
                Discover Top Companies Hiring
              </h1>
              <p className="text-center text-gray-600 dark:text-gray-300 mb-6 sm:mb-8 text-sm sm:text-base">
                Explore opportunities from leading employers across various industries
              </p>
              <Card className="border border-gray-200 dark:border-gray-700 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl sm:text-2xl text-primary dark:text-white">Find Your Dream Job</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSearch} className="grid gap-4 grid-cols-1 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <Input
                        placeholder="Job title, keywords, or company"
                        value={filters.query}
                        onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                        className="rounded-lg border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary transition-all duration-300"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <Input
                        placeholder="Location (e.g., Delhi)"
                        value={filters.location}
                        onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                        className="rounded-lg border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary transition-all duration-300"
                        list="location-suggestions"
                      />
                      <datalist id="location-suggestions">
                        {filtersConfig.location.map((loc) => (
                          <option key={loc.value} value={loc.value} />
                        ))}
                      </datalist>
                    </div>
                    {/* <div className="sm:col-span-2">
                      <Select
                        value={filters.jobType}
                        onValueChange={(value) => setFilters({ ...filters, jobType: value })}
                      >
                        <SelectTrigger className="rounded-lg border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary transition-all duration-300">
                          <SelectValue placeholder="Job Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="full-time">Full-time</SelectItem>
                          <SelectItem value="part-time">Part-time</SelectItem>
                          <SelectItem value="internship">Internship</SelectItem>
                        </SelectContent>
                      </Select>
                    </div> */}
                    <div className="sm:col-span-1">
                      <Button
                        type="submit"
                        className="w-full bg-primary hover:bg-primary/90 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                      >
                        Search
                      </Button>
                    </div>
                  </form>
                  <div className="mt-6 sm:mt-8 flex flex-wrap justify-center gap-2 sm:gap-3">
                    {industries.map((industry) => (
                      <Button
                        key={industry.value}
                        variant="outline"
                        size="sm"
                        onClick={() => handleTagClick(industry)}
                        className="text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-primary hover:text-white rounded-lg transition-all duration-300"
                      >
                        {industry.label}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>
        <LatestJobs />
        <TopCompanies />
        <CareerTips />
      </motion.div>
    </div>
  );
};

export default Home;