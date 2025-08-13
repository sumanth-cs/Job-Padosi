import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { loadStripe } from '@stripe/stripe-js';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { toast } from '../components/ui/sonner';
import { useAuth } from '../hooks/useAuth';
import { createCheckoutSession, getPayments, getPaymentConfig } from '../api/payments';
import { useLocation } from 'react-router-dom';

const stripePromise = loadStripe('pk_test_your_stripe_publishable_key');

function Payments() {
  const { user, loading: authLoading, token } = useAuth();
  const [payments, setPayments] = useState([]);
  const [paymentConfig, setPaymentConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const { jobId, type, amount } = location.state || {};

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !token) return;
      try {
        setLoading(true);
        const [paymentData, configData] = await Promise.all([
          getPayments(token),
          getPaymentConfig(token),
        ]);
        setPayments(paymentData.payments);
        setPaymentConfig(configData.paymentConfig);
      } catch (error) {
        toast.error('Error', {
          description: error.message || 'Failed to load data.',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, token]);

  useEffect(() => {
    if (jobId && type === 'featured_job' && amount) {
      handleCheckout(type, amount, jobId);
    }
  }, [jobId, type, amount]);

  const handleCheckout = async (type, amount, jobId) => {
    try {
      const data = { type, amount };
      if (jobId) data.jobId = jobId;
      const { sessionId } = await createCheckoutSession(data, token);
      const stripe = await stripePromise;
      const { error } = await stripe.redirectToCheckout({ sessionId });
      if (error) {
        toast.error('Error', {
          description: error.message || 'Failed to initiate checkout.',
        });
      }
    } catch (error) {
      toast.error('Error', {
        description: error.message || 'Failed to create checkout session.',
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
        {user.role === 'employer' && (
          <>
            <Card className="shadow-lg mb-8">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-primary">Subscription Plans</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paymentConfig?.subscriptionPlans.map((plan, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="p-4 border rounded-lg"
                    >
                      <h3 className="text-lg font-semibold">{plan.name}</h3>
                      <p className="text-gray-600">{plan.amount} {plan.currency.toUpperCase()}/month</p>
                      <p className="text-sm text-gray-500 mt-2">{plan.description}</p>
                      <Button
                        className="mt-4 w-full"
                        onClick={() => handleCheckout('subscription', plan.amount)}
                      >
                        Subscribe
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-lg mb-8">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-primary">Featured Job Posting</CardTitle>
              </CardHeader>
              <CardContent>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="p-4 border rounded-lg"
                >
                  <h3 className="text-lg font-semibold">Feature a Job</h3>
                  <p className="text-gray-600">{paymentConfig?.featuredJobPrice.amount} {paymentConfig?.currency.toUpperCase()}</p>
                  <p className="text-sm text-gray-500 mt-2">Highlight your job posting for 30 days.</p>
                  <Button
                    className="mt-4 w-full"
                    onClick={() => handleCheckout('featured_job', paymentConfig?.featuredJobPrice.amount)}
                    disabled
                  >
                    Pay after posting job
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
          </>
        )}
        {user.role === 'jobseeker' && (
          <Card className="shadow-lg mb-8">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-primary">Profile Promotion</CardTitle>
            </CardHeader>
            <CardContent>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="p-4 border rounded-lg"
              >
                <h3 className="text-lg font-semibold">Promote Your Profile</h3>
                <p className="text-gray-600">{paymentConfig?.profilePromotionPrice.amount} {paymentConfig?.currency.toUpperCase()}</p>
                <p className="text-sm text-gray-500 mt-2">Highlight your profile for 30 days to get noticed by employers.</p>
                <Button
                  className="mt-4 w-full"
                  onClick={() => handleCheckout('profile_promotion', paymentConfig?.profilePromotionPrice.amount)}
                >
                  Promote Now
                </Button>
              </motion.div>
            </CardContent>
          </Card>
        )}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">Payment History</CardTitle>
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
                        <p className="font-semibold">{payment.amount} {payment.currency.toUpperCase()}</p>
                        <p className="text-sm text-gray-500 capitalize">{payment.status}</p>
                      </div>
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

export default Payments;