import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { User, MapPin, Briefcase, Star } from 'lucide-react';

const CandidateCard = ({ candidate }) => {
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold text-primary">
            {candidate.name || 'N/A'}
          </CardTitle>
          {candidate.isPremium && (
            <div className="flex items-center gap-1 text-yellow-500">
              <Star className="w-4 h-4" />
              <span className="text-sm font-semibold">Premium</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {candidate.contactInfo?.address && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <MapPin className="w-4 h-4" />
              <span>{candidate.contactInfo.address}</span>
            </div>
          )}
          {candidate.skills?.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Briefcase className="w-4 h-4" />
              <span>{candidate.skills.map((s) => s.name).join(', ')}</span>
            </div>
          )}
          <div className="flex flex-wrap gap-2 mt-2">
            {candidate.skills?.slice(0, 3).map((skill, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-full"
              >
                {skill.name} ({skill.proficiency})
              </span>
            ))}
            {candidate.skills?.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-full">
                +{candidate.skills.length - 3} more
              </span>
            )}
          </div>
        </div>
        <Button asChild className="mt-4 w-full">
          <Link to={`/candidates/${candidate._id}`}>View Profile</Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default CandidateCard;