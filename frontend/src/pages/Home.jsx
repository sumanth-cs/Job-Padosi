import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import FeaturedJobs from '@/components/home/FeaturedJobs';
import CareerTips from '@/components/home/CareerTips';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getFeaturedJobs } from '@/api/jobs';
import { toast } from '@/components/ui/sonner';
import banner from '@/assets/Banner1.jpg'; // Adjust the path as necessary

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
    new Set(jobs?.map(job => ({
      _id: job.companyId?._id,
      companyName: job.companyId?.companyName,
      companyLogoUrl: job.companyId?.companyLogoUrl,
      industry: job.companyId?.industry,
      size: job.companyId?.size,
      website: job.companyId?.website,
    })))
  )
    .filter(company => company && company._id && company.companyName)
    .slice(0, 6);
  return (
    <section className="py-12 bg-background">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Top Companies Hiring Now</h2>
            <Button asChild variant="link" className="text-primary">
              <Link to="/companies">View All Companies</Link>
            </Button>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-32 bg-secondary/20 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : companies.length === 0 ? (
            <div className="text-center text-muted-foreground">
              No companies available. Check back later!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {companies.map((company, i) => (
                <Card key={i}>
                  <CardContent className="p-4 flex flex-col items-center">
                    {company.companyLogoUrl ? (
                      <img
                        src={company.companyLogoUrl}
                        alt={`${company.companyName} logo`}
                        className="h-12 w-12 rounded-md object-contain"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      className="h-12 w-12 rounded-md bg-secondary flex items-center justify-center text-primary font-medium"
                      style={{ display: company.companyLogoUrl ? 'none' : 'flex' }}
                    >
                      {company.companyName?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <p className="mt-2 text-sm font-medium text-center">{company.companyName}</p>
                    <p className="text-xs text-muted-foreground">{company.industry}</p>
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
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleTagClick = (tag) => {
    navigate(`/jobs?${tag.filter}=${encodeURIComponent(tag.value)}`);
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
          <div className="container">
            <img
              src={banner}
              alt="Job Padosi Banner"
              className="w-full h-64 lg:h-80 object-cover rounded-lg mb-8 shadow-md"
            />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl font-bold text-center mb-4 text-primary">
                Find Your Dream Job
              </h1>
              <p className="text-center text-muted-foreground mb-8">
                Search thousands of jobs from top companies
              </p>
              <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
                <div className="flex gap-2">
                  <Input
                    placeholder="Search jobs by skills, title, or company"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="submit">Search</Button>
                </div>
              </form>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {popularTags.map((tag, idx) => (
                  <Button
                    key={idx}
                    variant="outline"
                    size="sm"
                    onClick={() => handleTagClick(tag)}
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