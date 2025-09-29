import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/hooks/useAuth";
import { getReviews, deleteReview } from "@/api/admin";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Trash2 } from "lucide-react";
import { Briefcase } from "lucide-react";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import ExportButton from "@/components/admin/ExportButton";

function Reviews() {
  const { user, token, loading: authLoading } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companyId, setCompanyId] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !token) return;
      try {
        setLoading(true);
        const companyResponse = await fetch(
          `${import.meta.env.VITE_API_URL}/users/employers`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const companyData = await companyResponse.json();
        if (companyResponse.ok) {
          setCompanies(companyData.users || []);
        }
        const query = { page, limit: 10 };
        if (companyId) query.companyId = companyId;
        const data = await getReviews(query, token);
        setReviews(data.reviews || []);
        setTotalPages(data.totalPages || 1);
        const interval = setInterval(async () => {
          const updatedData = await getReviews(query, token);
          setReviews(updatedData.reviews || []);
        }, 30000);
        return () => clearInterval(interval);
      } catch (error) {
        toast.error("Failed to load reviews", {
          description:
            error.message || "An error occurred while fetching reviews.",
          action: { label: "Close", onClick: () => {} },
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
      toast.success("Review deleted successfully", {
        action: { label: "Close", onClick: () => {} },
      });
    } catch (error) {
      toast.error("Failed to delete review", {
        description: error.message || "An error occurred.",
        action: { label: "Close", onClick: () => {} },
      });
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary text-lg font-medium">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Unauthorized
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col  pb-20 md:pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-4 sm:p-6 lg:p-8"
        >
          <div className="max-w-7xl mx-auto">
            {" "}
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
                Review Management
              </h1>
              <ExportButton />
            </div>
            <div className="mb-6">
              <Select value={companyId} onValueChange={setCompanyId}>
                <SelectTrigger className="w-[200px] rounded-lg border-gray-400 dark:border-gray-900">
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
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-gray-800">
              <Table>
                <TableHeader className="sticky top-0 bg-gray-50 dark:bg-gray-900">
                  <TableRow>
                    <TableHead className="text-gray-900 dark:text-white">
                      Reviewer
                    </TableHead>
                    <TableHead className="text-gray-900 dark:text-white">
                      Company
                    </TableHead>
                    <TableHead className="text-gray-900 dark:text-white">
                      Rating
                    </TableHead>
                    <TableHead className="text-gray-900 dark:text-white">
                      Comment
                    </TableHead>
                    <TableHead className="text-gray-900 dark:text-white">
                      Created At
                    </TableHead>
                    <TableHead className="text-gray-900 dark:text-white">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews.map((review) => (
                    <motion.tr
                      key={review._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                    >
                      <TableCell className="text-gray-900 dark:text-white">
                        {review.userId?.name || "Unknown"}
                      </TableCell>
                      <TableCell className="text-gray-900 dark:text-white">
                        {review.companyId?.companyName || "Unknown"}
                      </TableCell>
                      <TableCell className="text-gray-900 dark:text-white">
                        {review.rating}/5
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-gray-900 dark:text-white">
                        {review.comment}
                      </TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-300">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteReview(review._id)}
                          className="bg-red-600 hover:bg-red-700 text-white"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
              {reviews.length === 0 && (
                <div className="text-center py-12">
                  <Briefcase className="h-16 w-16 mx-auto text-gray-400 dark:text-gray-500" />
                  <p className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                    No Reviews Found
                  </p>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                    There are no reviews to display at the moment.
                  </p>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-between">
              <Button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
              >
                Previous
              </Button>
              <span className="text-gray-600 dark:text-gray-300">
                Page {page} of {totalPages}
              </span>
              <Button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
              >
                Next
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
      <AdminMobileNav />
    </div>
  );
}

export default Reviews;
