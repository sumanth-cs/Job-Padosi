import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import FeaturedJobs from '@/components/home/FeaturedJobs';
import CareerTips from '@/components/home/CareerTips';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getFeaturedJobs } from '@/api/jobs';
import { toast } from '@/components/ui/sonner';
import banner from '@/assets/Banner1.jpg';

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
        tags: job.companyId?.tags,
      }))
    )
  )
    .filter(company => company && company._id && company.companyName)
    .slice(0, 6);

  return (
    <section className="py-12 bg-background">
      <div className="container px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Top Companies Hiring Now</h2>
            <Button asChild variant="link" className="text-black hover:text-black">
              <Link to="/companies">View All Companies</Link>
            </Button>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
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
                        className="h-12 w-12 sm:h-14 sm:w-14 rounded-md object-contain border border-gray-200 dark:border-gray-600"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      className="h-12 w-12 sm:h-14 sm:w-14 rounded-md bg-primary/10 flex items-center justify-center text-primary font-medium text-lg"
                      style={{ display: company.companyLogoUrl ? 'none' : 'flex' }}
                    >
                      {company.companyName?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <p className="mt-2 text-sm font-medium text-center text-gray-900 dark:text-white line-clamp-1">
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
  const [searchQuery, setSearchQuery] = useState(searchParams.get('query') || '');
  const [filters, setFilters] = useState({
    workMode: searchParams.get('workMode')?.split(',') || [],
    department: searchParams.get('department')?.split(',') || [],
    companyType: searchParams.get('companyType')?.split(',') || [],
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (searchQuery.trim()) query.set('query', searchQuery.trim());
    if (filters.workMode.length) query.set('workMode', filters.workMode.join(','));
    if (filters.department.length) query.set('department', filters.department.join(','));
    if (filters.companyType.length) query.set('companyType', filters.companyType.join(','));
    navigate(`/jobs?${query.toString()}`);
  };

  const handleTagClick = (tag) => {
    const updatedFilters = { ...filters };
    if (updatedFilters[tag.filter].includes(tag.value)) {
      updatedFilters[tag.filter] = updatedFilters[tag.filter].filter(v => v !== tag.value);
    } else {
      updatedFilters[tag.filter] = [...updatedFilters[tag.filter], tag.value];
    }
    setFilters(updatedFilters);
    const query = new URLSearchParams();
    if (searchQuery.trim()) query.set('query', searchQuery.trim());
    if (updatedFilters.workMode.length) query.set('workMode', updatedFilters.workMode.join(','));
    if (updatedFilters.department.length) query.set('department', updatedFilters.department.join(','));
    if (updatedFilters.companyType.length) query.set('companyType', updatedFilters.companyType.join(','));
    navigate(`/jobs?${query.toString()}`);
  };

  const popularTags = [
    { label: 'Remote', filter: 'workMode', value: 'remote' },
    { label: 'MNC', filter: 'companyType', value: 'foreign-mnc' },
    { label: 'Data Science', filter: 'department', value: 'data-science' },
    { label: 'Engineering', filter: 'department', value: 'engineering-software' },
    { label: 'Analytics', filter: 'department', value: 'analytics' },
    { label: 'Marketing', filter: 'department', value: 'marketing' },
  ];

  return (
    <div className="flex flex-col">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <section className="py-10 bg-background">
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
              <h1 className="text-3xl sm:text-4xl font-bold text-center mb-4 text-gray-900 dark:text-white">
                Find Your Dream Job
              </h1>
              <p className="text-center text-gray-600 dark:text-gray-300 mb-8 text-sm sm:text-base">
                Search thousands of jobs from top companies
              </p>
              <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                  <Input
                    placeholder="Search jobs by skills, title, or company"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 rounded-lg border-gray-400 dark:border-gray-900"
                  />
                  <Button type="submit" className="bg-primary hover:bg-primary/90 text-black">
                    Search
                  </Button>
                </div>
              </form>
              <div className="mt-6 flex flex-wrap justify-center gap-2 sm:gap-3">
                {popularTags.map((tag, idx) => (
                  <Button
                    key={idx}
                    variant={filters[tag.filter].includes(tag.value) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleTagClick(tag)}
                    className={`${
                      filters[tag.filter].includes(tag.value)
                        ? 'bg-primary text-white'
                        : 'border-primary text-primary hover:bg-primary/10'
                    } rounded-lg`}
                  >
                    {tag.label}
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