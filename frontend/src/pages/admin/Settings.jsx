import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/sonner';
import { useAuth } from '@/hooks/useAuth';
import { getPaymentConfig, updatePaymentConfig } from '@/api/admin';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';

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
          <div className="max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold text-primary mb-6">System Settings</h1>
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Payment Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">Subscription Plans</h3>
                  {paymentConfig.subscriptionPlans.map((plan, index) => (
                    <div key={index} className="flex gap-4 mb-4 p-4 border rounded-lg">
                      <Input
                        value={plan.name}
                        onChange={(e) => handlePlanChange(index, 'name', e.target.value)}
                        placeholder="Plan Name"
                      />
                      <Input
                        type="number"
                        value={plan.amount}
                        onChange={(e) => handlePlanChange(index, 'amount', parseFloat(e.target.value))}
                        placeholder="Amount"
                      />
                      <Input
                        value={plan.description}
                        onChange={(e) => handlePlanChange(index, 'description', e.target.value)}
                        placeholder="Description"
                      />
                      <Button variant="destructive" onClick={() => removePlan(index)}>
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button onClick={addPlan}>Add Plan</Button>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Featured Job Price</h3>
                  <div className="flex gap-4">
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
                    />
                  </div>
                </div>
                <Button onClick={handleUpdateConfig}>Save Changes</Button>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Settings;