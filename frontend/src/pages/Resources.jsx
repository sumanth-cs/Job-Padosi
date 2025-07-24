import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from '../components/ui/sonner';
import { getResources } from '../api/resources';

// Resources page with category filtering
function Resources() {
  const [resources, setResources] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;

  // Fetch resources
  useEffect(() => {
    const fetchResources = async () => {
      try {
        setLoading(true);
        const effectiveCategory = category === 'all' ? '' : category;
        const data = await getResources(effectiveCategory);
        setResources(data.resources || []);
        setRetryCount(0); // Reset retry count on success
      } catch (error) {
        if (retryCount < maxRetries) {
          setTimeout(() => {
            setRetryCount(retryCount + 1);
          }, 2000); // Retry after 2 seconds
        } else {
          toast.error('Failed to load resources', {
            description: 'Unable to fetch resources after multiple attempts. Please try again later.',
            action: {
              label: 'Retry',
              onClick: () => setRetryCount(0),
            },
          });
        }
      } finally {
        setLoading(false);
      }
    };
    fetchResources();
  }, [category, retryCount]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto"
      >
        <h1 className="text-3xl font-bold text-primary mb-6">Career Resources</h1>
        <div className="mb-6">
          <Select value={category} onValueChange={setCategory} defaultValue="all">
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="resume tips">Resume Tips</SelectItem>
              <SelectItem value="interview guides">Interview Guides</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {resources.length === 0 ? (
            <div className="col-span-full text-center text-gray-600">No resources found.</div>
          ) : (
            resources.map((resource) => (
              <motion.div
                key={resource._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold">{resource.title}</CardTitle>
                    <p className="text-sm text-gray-500 capitalize">{resource.category}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{resource.content}</p>
                    <p className="text-sm text-gray-500 mt-2">
                      {new Date(resource.createdAt).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default Resources;