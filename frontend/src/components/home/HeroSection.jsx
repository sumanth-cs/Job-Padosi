import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';

// Hero section with bold headline and CTA
function HeroSection() {
  return (
    <section className="bg-primary text-white py-20 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="max-w-5xl mx-auto text-center"
      >
        <h1 className="text-4xl md:text-6xl font-bold mb-4">
          Find Your Dream Job with Job Padosi
        </h1>
        <p className="text-lg md:text-xl mb-6">
          Connect with top employers and explore exciting career opportunities.
        </p>
        <Link to="/signup">
          <Button size="lg" variant="secondary">
            Get Started
          </Button>
        </Link>
      </motion.div>
    </section>
  );
}

export default HeroSection;