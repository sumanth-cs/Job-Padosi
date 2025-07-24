// frontend/src/components/home/JobSearch.jsx
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

const JobSearch = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (location) params.append('location', location);
    if (jobType) params.append('jobType', jobType);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <section className="py-12 bg-background">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          <h2 className="text-2xl font-bold text-center mb-8">Find Your Perfect Job</h2>
          
          <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <Input
                placeholder="Job title, keywords"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full"
              />
            </div>
            
            <div className="sm:col-span-4">
              <Input
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full"
              />
            </div>
            
            <div className="sm:col-span-2">
              <Select value={jobType} onValueChange={setJobType}>
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="sm:col-span-1">
              <Button type="submit" className="w-full">
                Search
              </Button>
            </div>
          </form>
          
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button variant="ghost" size="sm">
              Remote
            </Button>
            <Button variant="ghost" size="sm">
              Full-time
            </Button>
            <Button variant="ghost" size="sm">
              Entry Level
            </Button>
            <Button variant="ghost" size="sm">
              Tech
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default JobSearch;