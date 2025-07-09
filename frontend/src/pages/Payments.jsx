import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { loadStripe } from '@stripe/stripe-js';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useToast } from '../components/ui/sonner';
import { useAuth } from '../hooks/useAuth';
import { createCheckoutSession, getPayments } from '../api/payments';

// Initialize Stripe with your publishable key
const stripePromise = loadStripe('pk_test_your_stripe_publishable_key');

// Payments page for employers to select subscription or featured job payments
function Payments() {
  const { user, loading: authLoading } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch payment history
  useEffect(() => {
    const fetchPayments = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const data = await getPayments();
        setPayments(data.payments);
      } catch (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load payment history.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, [user, toast]);

  // Handle checkout session creation and redirect
  const handleCheckout = async (type, amount) => {
    try {
      const { sessionId } = await createCheckoutSession({ type, amount });
      const stripe = await stripePromise;
      const { error } = await stripe.redirectToCheckout({ sessionId });
      if (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to initiate checkout.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create checkout session.',
        variant: 'destructive',
      });
    }
  };

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user || user.role !== 'employer') {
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
        {/* Subscription Plans */}
        <Card className="shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">Subscription Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="p-4 border rounded-lg"
              >
                <h3 className="text-lg font-semibold">Basic Subscription</h3>
                <p className="text-gray-600">$10/month</p>
                <p className="text-sm text-gray-500 mt-2">Access to post up to 5 jobs monthly.</p>
                <Button
                  className="mt-4 w-full"
                  onClick={() => handleCheckout('subscription', 10)}
                >
                  Subscribe
                </Button>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="p-4 border rounded-lg"
              >
                <h3 className="text-lg font-semibold">Premium Subscription</h3>
                <p className="text-gray-600">$25/month</p>
                <p className="text-sm text-gray-500 mt-2">Unlimited job postings and priority support.</p>
                <Button
                  className="mt-4 w-full"
                  onClick={() => handleCheckout('subscription', 25)}
                >
                  Subscribe
                </Button>
              </motion.div>
            </div>
          </CardContent>
        </Card>

        {/* Featured Job Payment */}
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
              <p className="text-gray-600">$15 per job</p>
              <p className="text-sm text-gray-500 mt-2">Highlight your job posting for 30 days.</p>
              <Button
                className="mt-4 w-full"
                onClick={() => handleCheckout('featured_job', 15)}
              >
                Pay Now
              </Button>
            </motion.div>
          </CardContent>
        </Card>

        {/* Payment History */}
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
      </motion.div>
    </div>
  );
}

export default Payments;