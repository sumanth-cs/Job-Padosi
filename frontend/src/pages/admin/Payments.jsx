import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { getPayments } from '@/api/payments';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { toast } from '@/components/ui/sonner';
import { Briefcase } from 'lucide-react';
import AdminMobileNav from '@/components/admin/AdminMobileNav';

function Payments() {
  const { user, token, loading: authLoading } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const statusColors = {
    succeeded: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    failed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  };

  useEffect(() => {
    const fetchPayments = async () => {
      if (!user || !token) return;
      try {
        setLoading(true);
        const data = await getPayments(token);
        setPayments(data.payments || []);
        const interval = setInterval(async () => {
          const updatedData = await getPayments(token);
          setPayments(updatedData.payments || []);
        }, 30000);
        return () => clearInterval(interval);
      } catch (error) {
        toast.error('Failed to load payments', {
          description: error.message || 'An error occurred while fetching payments.',
          action: { label: 'Close', onClick: () => {} },
        });
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading) fetchPayments();
  }, [user, token, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary text-lg font-medium">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Unauthorized
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col pb-20 md:pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-4 sm:p-6 lg:p-8"
        >
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6">
              Payment Management
            </h1>
            <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Payment History</CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {payments.length === 0 ? (
                  <div className="text-center py-12">
                    <Briefcase className="h-16 w-16 mx-auto text-gray-400 dark:text-gray-500" />
                    <p className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No Payments Found</p>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">There are no payments to display at the moment.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {payments.map((payment) => (
                      <motion.div
                        key={payment._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white capitalize">{payment.type}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {new Date(payment.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900 dark:text-white">${payment.amount} {payment.currency.toUpperCase()}</p>
                            <span className={`px-2 py-1 rounded-full text-xs ${statusColors[payment.status]}`}>
                              {payment.status}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
       <AdminMobileNav />
    </div>
  );
}

export default Payments;