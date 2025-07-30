import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/sonner';
import { useAuth } from '@/hooks/useAuth';
import { getPayments } from '@/api/payments';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';

function Payments() {
  const { user, token, loading: authLoading } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      if (!user || !token) return;
      try {
        setLoading(true);
        const data = await getPayments(token);
        setPayments(data.payments || []);
        // Polling for real-time updates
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
            <h1 className="text-3xl font-bold text-primary mb-6">Payment Management</h1>
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Payment History</CardTitle>
              </CardHeader>
              <CardContent>
                {payments.length === 0 ? (
                  <div className="text-center text-gray-600">No payments found.</div>
                ) : (
                  <div className="space-y-4">
                    {payments.map((payment) => (
                      <motion.div
                        key={payment._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="p-4 border rounded-lg"
                      >
                        <div className="flex justify-between">
                          <div>
                            <p className="font-semibold capitalize">{payment.type}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(payment.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <p className="font-semibold">${payment.amount} {payment.currency.toUpperCase()}</p>
                            <p className="text-sm text-gray-500 capitalize">{payment.status}</p>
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
    </div>
  );
}

export default Payments;