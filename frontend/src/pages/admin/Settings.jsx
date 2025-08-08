import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/sonner';
import { useAuth } from '@/hooks/useAuth';
import { getPaymentConfig, updatePaymentConfig } from '@/api/admin';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Briefcase } from 'lucide-react';

function Settings() {
  const { user, token, loading: authLoading } = useAuth();
  const [paymentConfig, setPaymentConfig] = useState({
    stripeEnabled: false,
    subscriptionPlans: [],
    featuredJobPrice: { amount: 0, currency: 'usd' },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPaymentConfig = async () => {
      if (!user || !token) return;
      try {
        setLoading(true);
        const data = await getPaymentConfig(token);
        setPaymentConfig(data.paymentConfig);
      } catch (error) {
        toast.error('Failed to load payment configuration', {
          description: error.message || 'An error occurred.',
          action: { label: 'Close', onClick: () => {} },
        });
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading) fetchPaymentConfig();
  }, [user, token, authLoading]);

  const handleUpdateConfig = async () => {
    try {
      const data = await updatePaymentConfig(paymentConfig, token);
      setPaymentConfig(data.paymentConfig);
      toast.success('Payment configuration updated successfully', {
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to update payment configuration', {
        description: error.message || 'An error occurred.',
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  const handlePlanChange = (index, field, value) => {
    const updatedPlans = [...paymentConfig.subscriptionPlans];
    updatedPlans[index][field] = value;
    setPaymentConfig({ ...paymentConfig, subscriptionPlans: updatedPlans });
  };

  const addPlan = () => {
    setPaymentConfig({
      ...paymentConfig,
      subscriptionPlans: [
        ...paymentConfig.subscriptionPlans,
        { name: '', amount: 0, currency: 'usd', description: '' },
      ],
    });
  };

  const removePlan = (index) => {
    setPaymentConfig({
      ...paymentConfig,
      subscriptionPlans: paymentConfig.subscriptionPlans.filter((_, i) => i !== index),
    });
  };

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
      <div className="flex-1 flex flex-col">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-4 sm:p-6 lg:p-8"
        >
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6">
              System Settings
            </h1>
            <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Payment Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 p-4 sm:p-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Subscription Plans</h3>
                  {paymentConfig.subscriptionPlans.length === 0 && (
                    <div className="text-center py-12">
                      <Briefcase className="h-16 w-16 mx-auto text-gray-400 dark:text-gray-500" />
                      <p className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No Plans Found</p>
                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Add a new subscription plan to get started.</p>
                    </div>
                  )}
                  {paymentConfig.subscriptionPlans.map((plan, index) => (
                    <div key={index} className="flex flex-col sm:flex-row gap-4 mb-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
                      <Input
                        value={plan.name}
                        onChange={(e) => handlePlanChange(index, 'name', e.target.value)}
                        placeholder="Plan Name"
                        className="rounded-lg border-gray-400 dark:border-gray-900"
                      />
                      <Input
                        type="number"
                        value={plan.amount}
                        onChange={(e) => handlePlanChange(index, 'amount', parseFloat(e.target.value))}
                        placeholder="Amount"
                        className="rounded-lg border-gray-400 dark:border-gray-900"
                      />
                      <Input
                        value={plan.description}
                        onChange={(e) => handlePlanChange(index, 'description', e.target.value)}
                        placeholder="Description"
                        className="rounded-lg border-gray-400 dark:border-gray-900"
                      />
                      <Button
                        variant="destructive"
                        onClick={() => removePlan(index)}
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button
                    onClick={addPlan}
                    className="bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
                  >
                    Add Plan
                  </Button>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Featured Job Price</h3>
                  <div className="flex gap-4 mt-2">
                    <Input
                      type="number"
                      value={paymentConfig.featuredJobPrice.amount}
                      onChange={(e) =>
                        setPaymentConfig({
                          ...paymentConfig,
                          featuredJobPrice: { ...paymentConfig.featuredJobPrice, amount: parseFloat(e.target.value) },
                        })
                      }
                      placeholder="Amount"
                      className="rounded-lg border-gray-400 dark:border-gray-900"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleUpdateConfig}
                  className="bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
                >
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Settings;