// frontend/src/pages/Home.jsx
import { motion } from 'framer-motion';
import HeroSection from '@/components/home/HeroSection';
import JobSearch from '@/components/home/JobSearch';
import FeaturedJobs from '@/components/home/FeaturedJobs';
import CareerTips from '@/components/home/CareerTips';

const Home = () => {
  return (
    <div className="flex flex-col">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <HeroSection />
        <JobSearch />
        <FeaturedJobs />
        <CareerTips />
      </motion.div>
    </div>
  );
};

export default Home;