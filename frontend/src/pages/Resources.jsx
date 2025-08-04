import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useSearchParams } from 'react-router-dom';
import { staticResources } from '../data/resources';

function Resources() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [resources, setResources] = useState([]);
  const [category, setCategory] = useState(searchParams.get('category') || 'all');

  // Filter resources based on category
  useEffect(() => {
    const selectedCategory = category === 'all' ? '' : category;
    const filteredResources = selectedCategory
      ? staticResources.filter((resource) => resource.category === selectedCategory)
      : staticResources;
    setResources(filteredResources);
    // Update URL with category
    setSearchParams(selectedCategory ? { category: selectedCategory } : {});
  }, [category, setSearchParams]);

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
              <SelectItem value="resume-tips">Resume Tips</SelectItem>
              <SelectItem value="interview-preparation">Interview Preparation</SelectItem>
              <SelectItem value="career-growth">Career Growth</SelectItem>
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
                    <p className="text-sm text-gray-500 capitalize">{resource.category.replace('-', ' ')}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{resource.content}</p>
                    {/* <p className="text-sm text-gray-500 mt-2">
                      {new Date(resource.createdAt).toLocaleDateString()}
                    </p> */}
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