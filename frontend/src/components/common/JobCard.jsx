import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, DollarSign, Briefcase } from 'lucide-react';

const JobCard = ({ job, index }) => {
  const companyName = job.companyId?.companyName || 'Unknown';
  const companyLogo = job.companyId?.companyLogoUrl || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="card border border-gray-200 dark:border-gray-700 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 bg-gradient-to-b from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 min-h-[280px] sm:min-h-[320px] flex flex-col"
    >
      <div className="p-4 sm:p-6 flex flex-col h-full">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-2 sm:gap-4">
          <div className="flex-1">
            <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 dark:text-white line-clamp-1">{job.title}</h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1">{companyName}</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {companyLogo ? (
              <img
                src={companyLogo}
                alt={`${companyName} logo`}
                className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 rounded-md object-contain border border-gray-200 dark:border-gray-600"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 rounded-md bg-primary/10 flex items-center justify-center text-primary font-medium text-sm sm:text-base md:text-lg"
              style={{ display: companyLogo ? 'none' : 'flex' }}
            >
              {companyName.charAt(0).toUpperCase() || '?'}
            </div>
          </div>
        </div>
        <div className="mt-3 sm:mt-4 space-y-2 sm:space-y-3 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
          <div className="flex items-center gap-2">
            <MapPin className="h-3 w-3 sm:h-4 sm:w-4 text-black" />
            <span>{job.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 text-black" />
            <span>{job.salary ? `₹${job.salary.toLocaleString()}` : 'Not specified'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Briefcase className="h-3 w-3 sm:h-4 sm:w-4 text-black" />
            <Badge variant="outline" className="capitalize border-primary text-primary px-2 py-0.5 text-xs sm:text-sm">
              {job.jobType}
            </Badge>
          </div>
        </div>
        <div className="mt-3 sm:mt-4 flex flex-wrap gap-2 max-h-10 overflow-hidden">
          {job.skills.slice(0, 2).map((skill, i) => (
            <Badge
              key={i}
              variant="secondary"
              className="bg-primary/10 text-primary hover:bg-primary/20 px-2 py-0.5 text-xs sm:text-sm truncate"
            >
              {skill}
            </Badge>
          ))}
          {job.skills.length > 2 && (
            <Badge variant="outline" className="border-primary text-primary px-2 py-0.5 text-xs sm:text-sm">
              +{job.skills.length - 2} more
            </Badge>
          )}
        </div>
        <div className="mt-auto pt-3 sm:pt-4">
          <Button
            asChild
            variant="default"
            className="w-full bg-primary hover:bg-primary/90 text-white py-2 rounded-lg shadow-sm text-sm sm:text-base"
          >
            <Link to={`/jobs/${job._id}`}>View Details</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default JobCard;