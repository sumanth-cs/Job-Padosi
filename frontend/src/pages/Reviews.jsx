import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Rating } from '../components/ui/rating';
import { useToast } from '../components/ui/sonner';
import { useAuth } from '../hooks/useAuth';
import { createReview, getReviews, deleteReview } from '../api/reviews';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { User } from 'lucide-react';

// Reviews page for submitting and viewing company reviews
function Reviews() {
  const { user, loading: authLoading } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [companyId, setCompanyId] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch companies (employers) and reviews
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch companies (mocked as we don't have a direct endpoint; assume backend provides employer list)
        const response = await fetch('/api/users/employers', {
          headers: { Authorization: `Bearer ${user?.token}` },
        });
        const data = await response.json();
        if (response.ok) {
          setCompanies(data.users || []);
        }

        // Fetch reviews if companyId is set
        if (companyId) {
          const reviewData = await getReviews(companyId);
          setReviews(reviewData.reviews);
        }
      } catch (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load data.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchData();
  }, [companyId, user, toast]);

  // Handle review submission
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!companyId || !rating || !comment.trim()) {
      toast({
        title: 'Error',
        description: 'Please fill all fields.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const review = await createReview({ companyId, rating, comment });
      setReviews([...reviews, review.review]);
      setRating(0);
      setComment('');
      toast({
        title: 'Success',
        description: 'Review submitted successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit review.',
        variant: 'destructive',
      });
    }
  };

  // Handle review deletion (admin only)
  const handleDeleteReview = async (reviewId) => {
    try {
      await deleteReview(reviewId);
      setReviews(reviews.filter((r) => r._id !== reviewId));
      toast({
        title: 'Success',
        description: 'Review deleted successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete review.',
        variant: 'destructive',
      });
    }
  };

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Unauthorized</div>;
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto"
      >
        <h1 className="text-3xl font-bold text-primary mb-6">Company Reviews</h1>

        {/* Review Submission Form */}
        {user.role === 'jobseeker' && (
          <Card className="shadow-lg mb-8">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">Submit a Review</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <Select value={companyId} onValueChange={setCompanyId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a company" />
                  </SelectTrigger>
                  <SelectContent>
                    {companies.map((company) => (
                      <SelectItem key={company._id} value={company._id}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Rating value={rating} onChange={setRating} max={5} />
                <Input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write your review..."
                  className="min-h-[100px]"
                />
                <Button type="submit">Submit Review</Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Reviews List */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            {reviews.length === 0 ? (
              <div className="text-center text-gray-600">No reviews found.</div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <motion.div
                    key={review._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="p-4 border rounded-lg"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <p className="font-semibold">{review.userId.name}</p>
                        </div>
                        <Rating value={review.rating} readOnly max={5} />
                        <p className="text-gray-600 mt-2">{review.comment}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {user.role === 'admin' && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteReview(review._id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Reviews;