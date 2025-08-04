import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const JobCard = ({ job, index }) => {
  const companyName = job.companyId?.companyName || 'Unknown';
  const companyLogo = job.companyId?.companyLogoUrl || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="card overflow-hidden hover:shadow-lg transition-shadow"
    >
      <div className="p-6">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold line-clamp-1">{job.title}</h3>
            <p className="text-sm text-muted-foreground">{companyName}</p>
          </div>
          {companyLogo ? (
            <img
              src={companyLogo}
              alt={`${companyName} logo`}
              className="h-12 w-12 rounded-md object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div
            className="h-12 w-12 rounded-md bg-secondary flex items-center justify-center text-primary font-medium"
            style={{ display: companyLogo ? 'none' : 'flex' }}
          >
            {companyName.charAt(0).toUpperCase() || '?'}
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Location:</span>
            <span>{job.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Salary:</span>
            <span>{job.salary ? `₹${job.salary.toLocaleString()}` : 'Not specified'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Type:</span>
            <Badge variant="outline" className="capitalize">
              {job.jobType}
            </Badge>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {job.skills.slice(0, 3).map((skill, i) => (
            <Badge key={i} variant="secondary">
              {skill}
            </Badge>
          ))}
          {job.skills.length > 3 && (
            <Badge variant="outline">+{job.skills.length - 3} more</Badge>
          )}
        </div>
      </div>
      <div className="border-t p-4 bg-secondary/10">
        <Button asChild variant="link" className="w-full text-primary">
          <Link to={`/jobs/${job._id}`}>View Details</Link>
        </Button>
      </div>
    </motion.div>
  );
};

export default JobCard;