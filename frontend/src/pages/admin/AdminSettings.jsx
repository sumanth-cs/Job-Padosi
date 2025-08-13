import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';
import { useAuth } from '@/hooks/useAuth';
import { getPaymentConfig, updatePaymentConfig } from '@/api/payments';

const AdminSettings = () => {
  const { user, token } = useAuth();
  const [formData, setFormData] = useState({
    stripeAccountId: '',
    subscriptionPlans: [
      { name: 'Basic', amount: 10, currency: 'usd', description: 'Basic subscription plan' },
      { name: 'Pro', amount: 20, currency: 'usd', description: 'Pro subscription plan' },
    ],
    featuredJobPrice: { amount: 50, currency: 'usd' },
    profilePromotionPrice: { amount: 30, currency: 'usd' },
    currency: 'usd',
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const { paymentConfig } = await getPaymentConfig(token);
        setFormData({
          stripeAccountId: paymentConfig.stripeAccountId || '',
          subscriptionPlans: paymentConfig.subscriptionPlans || formData.subscriptionPlans,
          featuredJobPrice: paymentConfig.featuredJobPrice || formData.featuredJobPrice,
          profilePromotionPrice: paymentConfig.profilePromotionPrice || formData.profilePromotionPrice,
          currency: paymentConfig.currency || 'usd',
        });
      } catch (error) {
        toast.error('Failed to load payment configuration', { description: error.message });
      } finally {
        setIsLoading(false);
      }
    };
    if (user?.role === 'admin' && token) {
      fetchConfig();
    }
  }, [user, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await updatePaymentConfig(formData, token);
      toast.success('Payment configuration updated successfully');
    } catch (error) {
      toast.error('Failed to update payment configuration', { description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlanChange = (index, field, value) => {
    const updatedPlans = [...formData.subscriptionPlans];
    updatedPlans[index] = { ...updatedPlans[index], [field]: value };
    setFormData({ ...formData, subscriptionPlans: updatedPlans });
  };

  const addPlan = () => {
    setFormData({
      ...formData,
      subscriptionPlans: [
        ...formData.subscriptionPlans,
        { name: '', amount: 0, currency: 'usd', description: '' },
      ],
    });
  };

  const removePlan = (index) => {
    setFormData({
      ...formData,
      subscriptionPlans: formData.subscriptionPlans.filter((_, i) => i !== index),
    });
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-lg text-gray-600 dark:text-gray-400">Unauthorized</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto"
      >
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">Payment Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="stripeAccountId">Stripe Account ID</Label>
                <Input
                  id="stripeAccountId"
                  value={formData.stripeAccountId}
                  onChange={(e) => setFormData({ ...formData, stripeAccountId: e.target.value })}
                  placeholder="Enter Stripe Account ID"
                  required
                />
              </div>
              <div>
                <Label>Currency</Label>
                <Select
                  value={formData.currency}
                  onValueChange={(value) => setFormData({ ...formData, currency: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="usd">USD</SelectItem>
                    <SelectItem value="inr">INR</SelectItem>
                    <SelectItem value="eur">EUR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Subscription Plans</Label>
                {formData.subscriptionPlans.map((plan, index) => (
                  <div key={index} className="border p-4 rounded-lg mt-2 space-y-2">
                    <Input
                      placeholder="Plan Name"
                      value={plan.name}
                      onChange={(e) => handlePlanChange(index, 'name', e.target.value)}
                      required
                    />
                    <Input
                      type="number"
                      placeholder="Amount"
                      value={plan.amount}
                      onChange={(e) => handlePlanChange(index, 'amount', parseFloat(e.target.value))}
                      required
                    />
                    <Input
                      placeholder="Description"
                      value={plan.description}
                      onChange={(e) => handlePlanChange(index, 'description', e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => removePlan(index)}
                      disabled={formData.subscriptionPlans.length === 1}
                    >
                      Remove Plan
                    </Button>
                  </div>
                ))}
                <Button type="button" onClick={addPlan} className="mt-2">
                  Add Plan
                </Button>
              </div>
              <div>
                <Label>Featured Job Price</Label>
                <Input
                  type="number"
                  value={formData.featuredJobPrice.amount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      featuredJobPrice: { ...formData.featuredJobPrice, amount: parseFloat(e.target.value) },
                    })
                  }
                  required
                />
              </div>
              <div>
                <Label>Profile Promotion Price</Label>
                <Input
                  type="number"
                  value={formData.profilePromotionPrice.amount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      profilePromotionPrice: { ...formData.profilePromotionPrice, amount: parseFloat(e.target.value) },
                    })
                  }
                  required
                />
              </div>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Settings'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default AdminSettings;