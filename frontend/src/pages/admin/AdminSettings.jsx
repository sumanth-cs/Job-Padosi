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


// Social Media Settings Section
const SocialMediaSettings = () => {
  const [config, setConfig] = useState({
    whatsappNumber: '',
    whatsappMessage: '',
    socialLinks: []
  });
  const [newLink, setNewLink] = useState({ title: '', url: '', icon: '🔗' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch('/api/social-media');
      const data = await response.json();
      if (data.success) {
        setConfig(data.data);
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    }
  };

  const addLink = () => {
    if (newLink.title && newLink.url) {
      setConfig(prev => ({
        ...prev,
        socialLinks: [...prev.socialLinks, { ...newLink, isActive: true }]
      }));
      setNewLink({ title: '', url: '', icon: '🔗' });
    }
  };

  const removeLink = (index) => {
    setConfig(prev => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((_, i) => i !== index)
    }));
  };

  const updateConfig = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/social-media', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(config)
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Social media settings updated successfully');
      }
    } catch (error) {
      toast.error('Error updating settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Social Media Updates</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>WhatsApp Number</Label>
            <Input
              value={config.whatsappNumber}
              onChange={(e) => setConfig(prev => ({ ...prev, whatsappNumber: e.target.value }))}
              placeholder="+919876543210"
            />
          </div>
          <div>
            <Label>WhatsApp Message</Label>
            <Input
              value={config.whatsappMessage}
              onChange={(e) => setConfig(prev => ({ ...prev, whatsappMessage: e.target.value }))}
              placeholder="Default message"
            />
          </div>
        </div>

        <div>
          <Label>Social Media Links</Label>
          <div className="space-y-3 mt-2">
            {config.socialLinks.map((link, index) => (
              <div key={index} className="flex gap-2 items-center">
                <Input value={link.icon} onChange={(e) => {
                  const newLinks = [...config.socialLinks];
                  newLinks[index].icon = e.target.value;
                  setConfig(prev => ({ ...prev, socialLinks: newLinks }));
                }} className="w-20" />
                <Input value={link.title} onChange={(e) => {
                  const newLinks = [...config.socialLinks];
                  newLinks[index].title = e.target.value;
                  setConfig(prev => ({ ...prev, socialLinks: newLinks }));
                }} placeholder="Title" />
                <Input value={link.url} onChange={(e) => {
                  const newLinks = [...config.socialLinks];
                  newLinks[index].url = e.target.value;
                  setConfig(prev => ({ ...prev, socialLinks: newLinks }));
                }} placeholder="URL" />
                <Button variant="destructive" onClick={() => removeLink(index)}>
                  Remove
                </Button>
              </div>
            ))}
          </div>
          
          <div className="flex gap-2 mt-3">
            <Input value={newLink.icon} onChange={(e) => setNewLink(prev => ({ ...prev, icon: e.target.value }))} 
              placeholder="🔗" className="w-20" />
            <Input value={newLink.title} onChange={(e) => setNewLink(prev => ({ ...prev, title: e.target.value }))} 
              placeholder="Title" />
            <Input value={newLink.url} onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))} 
              placeholder="URL" />
            <Button onClick={addLink}>Add Link</Button>
          </div>
        </div>

        <Button onClick={updateConfig} disabled={loading}>
          {loading ? 'Saving...' : 'Save Settings'}
        </Button>
      </CardContent>
    </Card>
  );
};

// Payment Settings Section
const PaymentSettingsSection = () => {
  const [settings, setSettings] = useState({
    razorpayLink: '',
    upiId: '',
    bankDetails: {
      accountHolderName: '',
      accountNumber: '',
      ifscCode: '',
      bankName: '',
      branchName: '',
      qrCodeUrl: ''
    },
    paymentMethod: 'razorpay'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings/payment');
      const data = await response.json();
      if (data.success) {
        setSettings(data.data);
      }
    } catch (error) {
      console.error('Error fetching payment settings:', error);
    }
  };

  const updateSettings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/settings/payment', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Payment settings updated successfully');
      }
    } catch (error) {
      toast.error('Error updating payment settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label>Razorpay Payment Link</Label>
          <Input
            value={settings.razorpayLink}
            onChange={(e) => setSettings(prev => ({ ...prev, razorpayLink: e.target.value }))}
            placeholder="https://razorpay.me/@yourusername"
          />
        </div>

        <div>
          <Label>UPI ID</Label>
          <Input
            value={settings.upiId}
            onChange={(e) => setSettings(prev => ({ ...prev, upiId: e.target.value }))}
            placeholder="yourname@upi"
          />
        </div>

        <div>
          <Label>Bank Details</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <Input
              value={settings.bankDetails.accountHolderName}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                bankDetails: { ...prev.bankDetails, accountHolderName: e.target.value }
              }))}
              placeholder="Account Holder Name"
            />
            <Input
              value={settings.bankDetails.accountNumber}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                bankDetails: { ...prev.bankDetails, accountNumber: e.target.value }
              }))}
              placeholder="Account Number"
            />
            <Input
              value={settings.bankDetails.ifscCode}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                bankDetails: { ...prev.bankDetails, ifscCode: e.target.value }
              }))}
              placeholder="IFSC Code"
            />
            <Input
              value={settings.bankDetails.bankName}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                bankDetails: { ...prev.bankDetails, bankName: e.target.value }
              }))}
              placeholder="Bank Name"
            />
            <Input
              value={settings.bankDetails.branchName}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                bankDetails: { ...prev.bankDetails, branchName: e.target.value }
              }))}
              placeholder="Branch Name"
            />
            <Input
              value={settings.bankDetails.qrCodeUrl}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                bankDetails: { ...prev.bankDetails, qrCodeUrl: e.target.value }
              }))}
              placeholder="QR Code Image URL"
            />
          </div>
        </div>

        <Button onClick={updateSettings} disabled={loading}>
          {loading ? 'Saving...' : 'Save Payment Settings'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default AdminSettings;