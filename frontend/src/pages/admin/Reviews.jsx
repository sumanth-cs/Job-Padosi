import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';
import { useAuth } from '@/hooks/useAuth';
import { getReviews, deleteReview } from '@/api/admin';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';

function Reviews() {
  const { user, token, loading: authLoading } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companyId, setCompanyId] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !token) return;
      try {
        setLoading(true);
        // Fetch companies
        const companyResponse = await fetch(`${import.meta.env.VITE_API_URL}/users/employers`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const companyData = await companyResponse.json();
        if (companyResponse.ok) {
          setCompanies(companyData.users || []);
        }
        // Fetch reviews
        const query = { page, limit: 10 };
        if (companyId) query.companyId = companyId;
        const data = await getReviews(query, token);
        setReviews(data.reviews || []);
        setTotalPages(data.totalPages || 1);
        // Polling for real-time updates
        const interval = setInterval(async () => {
          const updatedData = await getReviews(query, token);
          setReviews(updatedData.reviews || []);
        }, 30000);
        return () => clearInterval(interval);
      } catch (error) {
        toast.error('Failed to load reviews', {
          description: error.message || 'An error occurred while fetching reviews.',
          action: { label: 'Close', onClick: () => {} },
        });
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading) fetchData();
  }, [user, token, authLoading, companyId, page]);

  const handleDeleteReview = async (reviewId) => {
    try {
      await deleteReview(reviewId, token);
      setReviews(reviews.filter((r) => r._id !== reviewId));
      toast.success('Review deleted successfully', {
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to delete review', {
        description: error.message || 'An error occurred.',
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user || user.role !== 'admin') {
    return <div className="min-h-screen flex items-center justify-center">Unauthorized</div>;
  }

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col">
        <AdminHeader />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-4 md:p-8"
        >
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold text-primary mb-6">Review Management</h1>
            <div className="mb-4 flex gap-4">
              <Select value={companyId} onValueChange={setCompanyId}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by company" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Companies</SelectItem>
                  {companies.map((company) => (
                    <SelectItem key={company._id} value={company._id}>
                      {company.companyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reviewer</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviews.map((review) => (
                  <motion.tr
                    key={review._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <TableCell>{review.userId?.name || 'Unknown'}</TableCell>
                    <TableCell>{review.companyId?.companyName || 'Unknown'}</TableCell>
                    <TableCell>{review.rating}/5</TableCell>
                    <TableCell className="max-w-xs truncate">{review.comment}</TableCell>
                    <TableCell>{new Date(review.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteReview(review._id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
            {reviews.length === 0 && (
              <div className="text-center text-gray-600 mt-4">No reviews found.</div>
            )}
            <div className="mt-4 flex justify-between">
              <Button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <Button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Reviews;