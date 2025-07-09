import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

// JobCard component for displaying job summary
function JobCard({ job }) {
  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-primary">
          {job.title}
        </CardTitle>
        <p className="text-sm text-gray-600">{job.companyId.companyName}</p>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm text-gray-600">Location: {job.location}</p>
        <p className="text-sm text-gray-600">Salary: ${job.salary.toLocaleString()}</p>
        <Link
          to={`/jobs/${job._id}`}
          className="inline-block text-primary hover:underline"
        >
          View Details
        </Link>
      </CardContent>
    </Card>
  );
}

export default JobCard;