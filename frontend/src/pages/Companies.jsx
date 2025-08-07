import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from '@/components/ui/sonner';
import { apiRequest } from '../utils/apiHelpers';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationNext } from '@/components/ui/pagination';

const fetchCompanies = async ({ page = 1, limit = 10, tags }) => {
  const queryParams = new URLSearchParams({ page, limit });
  if (tags) queryParams.set('tags', tags.join(','));
  const response = await apiRequest({
    method: 'GET',
    url: `companies?${queryParams.toString()}`,
  });
  return response || { companies: [], totalPages: 1, currentPage: 1 };
};

const Companies = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page')) || 1;
  const tags = searchParams.get('tags')?.split(',') || [];

  const { data, isLoading, error } = useQuery({
    queryKey: ['companies', page, tags],
    queryFn: () => fetchCompanies({ page, limit: 10, tags }),
    onError: (error) => {
      console.error('Error fetching companies:', error);
      toast.error('Failed to load companies', {
        description: error.message || 'An error occurred while fetching companies.',
        action: { label: 'Close', onClick: () => {} },
      });
    },
  });

  const companies = data?.companies || [];
  const totalPages = data?.totalPages || 1;
  const currentPage = data?.currentPage || 1;

  const handleTagClick = (tag) => {
    const updatedTags = tags.includes(tag)
      ? tags.filter(t => t !== tag)
      : [...tags, tag];
    setSearchParams({ page: 1, tags: updatedTags.join(',') });
  };

  const companyTags = [
    { label: 'Unicorn', value: 'unicorn' },
    { label: 'MNC', value: 'mnc' },
    { label: 'Startup', value: 'startup' },
    { label: 'Product Based', value: 'product-based' },
    { label: 'Internet', value: 'internet' },
    { label: 'Top Companies', value: 'top' },
    { label: 'IT Companies', value: 'it' },
    { label: 'Fintech', value: 'fintech' },
    { label: 'Sponsored', value: 'sponsored' },
    { label: 'Featured', value: 'featured' },
  ];

  return (
    <div className="container py-8 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 text-gray-900 dark:text-white">Explore Companies</h1>
        <div className="mb-6 flex flex-wrap gap-2 sm:gap-3">
          {companyTags.map((tag, idx) => (
            <Button
              key={idx}
              variant={tags.includes(tag.value) ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleTagClick(tag.value)}
              className={`${
                tags.includes(tag.value)
                  ? 'bg-primary text-white'
                  : 'border-primary text-primary hover:bg-primary/10'
              } rounded-lg`}
            >
              {tag.label}
            </Button>
          ))}
        </div>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : companies.length === 0 ? (
          <div className="text-center text-gray-600 dark:text-gray-300">
            No companies available. Check back later!
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {companies.map((company, i) => (
                <motion.div
                  key={company._id || i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.1 }}
                >
                  <Card className="border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-shadow duration-300 bg-white dark:bg-gray-800">
                    <CardHeader className="p-4">
                      <div className="flex items-center gap-4">
                        {company.companyLogoUrl ? (
                          <img
                            src={company.companyLogoUrl}
                            alt={`${company.companyName} logo`}
                            className="h-14 w-14 sm:h-16 sm:w-16 rounded-md object-contain border border-gray-200 dark:border-gray-600"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div
                          className="h-14 w-14 sm:h-16 sm:w-16 rounded-md bg-primary/10 flex items-center justify-center text-primary font-medium text-xl"
                          style={{ display: company.companyLogoUrl ? 'none' : 'flex' }}
                        >
                          {company.companyName?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <div>
                          <CardTitle className="text-lg sm:text-xl text-gray-900 dark:text-white">
                            {company.companyName || 'Unnamed Company'}
                          </CardTitle>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{company.industry || 'Not specified'}</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4">
                      <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3">
                        {company.description || 'No description available'}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <span className="text-gray-500 dark:text-gray-400">Size:</span>
                          <span>{company.size || 'Not specified'}</span>
                        </div>
                        {company.website && (
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                            <span className="text-gray-500 dark:text-gray-400">Website:</span>
                            <a
                              href={company.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                            >
                              {company.website.replace(/^https?:\/\//, '')}
                            </a>
                          </div>
                        )}
                      </div>
                      <Button
                        asChild
                        variant="outline"
                        className="w-full border-primary text-primary hover:bg-primary/10"
                      >
                        <Link to={`/jobs?topCompanies=${encodeURIComponent(company.companyName)}`}>
                          View Jobs
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            {totalPages > 1 && (
              <Pagination className="mt-6">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage > 1) {
                          setSearchParams({ page: currentPage - 1, tags: tags.join(',') });
                        }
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
                          setSearchParams({ page: i + 1, tags: tags.join(',') });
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
                        if (currentPage < totalPages) {
                          setSearchParams({ page: currentPage + 1, tags: tags.join(',') });
                        }
                      }}
                      disabled={currentPage === totalPages}
                      className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary"
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
};

export default Companies;