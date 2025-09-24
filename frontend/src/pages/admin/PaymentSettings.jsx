import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/sonner';
import { useAuth } from '@/hooks/useAuth';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminMobileNav from '@/components/admin/AdminMobileNav';

const PaymentSettings = () => {
  const { user, token } = useAuth();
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
    if (user?.role === 'admin') {
      fetchSettings();
    }
  }, [user]);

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
      } else {
        throw new Error(data.message || 'Failed to update settings');
      }
    } catch (error) {
      toast.error('Error updating payment settings', { description: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-lg text-gray-600 dark:text-gray-400">Unauthorized</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <div className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">
            Payment Settings
          </h1>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Online Payment Methods</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Razorpay Payment Link</Label>
                <Input
                  value={settings.razorpayLink}
                  onChange={(e) => setSettings(prev => ({ ...prev, razorpayLink: e.target.value }))}
                  placeholder="https://razorpay.me/@yourusername"
                  className="mt-1"
                />
                <p className="text-sm text-gray-500 mt-1">
                  This link will be used for Razorpay payments
                </p>
              </div>

              <div>
                <Label>UPI ID</Label>
                <Input
                  value={settings.upiId}
                  onChange={(e) => setSettings(prev => ({ ...prev, upiId: e.target.value }))}
                  placeholder="yourname@upi"
                  className="mt-1"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Your UPI ID for direct payments
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bank Transfer Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Account Holder Name</Label>
                  <Input
                    value={settings.bankDetails.accountHolderName}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      bankDetails: { ...prev.bankDetails, accountHolderName: e.target.value }
                    }))}
                    placeholder="Account Holder Name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Account Number</Label>
                  <Input
                    value={settings.bankDetails.accountNumber}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      bankDetails: { ...prev.bankDetails, accountNumber: e.target.value }
                    }))}
                    placeholder="Account Number"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>IFSC Code</Label>
                  <Input
                    value={settings.bankDetails.ifscCode}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      bankDetails: { ...prev.bankDetails, ifscCode: e.target.value }
                    }))}
                    placeholder="IFSC Code"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Bank Name</Label>
                  <Input
                    value={settings.bankDetails.bankName}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      bankDetails: { ...prev.bankDetails, bankName: e.target.value }
                    }))}
                    placeholder="Bank Name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Branch Name</Label>
                  <Input
                    value={settings.bankDetails.branchName}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      bankDetails: { ...prev.bankDetails, branchName: e.target.value }
                    }))}
                    placeholder="Branch Name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>QR Code Image URL</Label>
                  <Input
                    value={settings.bankDetails.qrCodeUrl}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      bankDetails: { ...prev.bankDetails, qrCodeUrl: e.target.value }
                    }))}
                    placeholder="https://example.com/qr-code.png"
                    className="mt-1"
                  />
                </div>
              </div>

              {settings.bankDetails.qrCodeUrl && (
                <div className="text-center">
                  <Label>QR Code Preview</Label>
                  <div className="mt-2">
                    <img 
                      src={settings.bankDetails.qrCodeUrl} 
                      alt="QR Code Preview" 
                      className="h-32 w-32 mx-auto border rounded-lg"
                    />
                  </div>
                </div>
              )}

              <Button onClick={updateSettings} disabled={loading} className="w-full">
                {loading ? 'Saving...' : 'Save Payment Settings'}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
       <AdminMobileNav />
    </div>
  );
};

export default PaymentSettings;