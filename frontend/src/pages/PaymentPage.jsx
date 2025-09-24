import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const PaymentPage = () => {
  const [paymentSettings, setPaymentSettings] = useState(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPaymentSettings();
  }, []);

  const fetchPaymentSettings = async () => {
    try {
      const response = await fetch('/api/settings/payment');
      const data = await response.json();
      if (data.success) {
        setPaymentSettings(data.data);
      }
    } catch (error) {
      console.error('Error fetching payment settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRazorpayPayment = () => {
    if (paymentSettings?.razorpayLink) {
      window.open(paymentSettings.razorpayLink, '_blank');
    }
  };

  const handleUPIPayment = () => {
    if (paymentSettings?.upiId) {
      const upiUrl = `upi://pay?pa=${paymentSettings.upiId}&pn=Job%20Padosi&am=${amount}&cu=INR`;
      window.location.href = upiUrl;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        <h1 className="text-3xl font-bold text-center mb-8">Make a Payment</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Payment Amount Input */}
          <Card className="col-span-full">
            <CardHeader>
              <CardTitle>Enter Amount</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="amount">Amount (INR)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Razorpay Payment */}
          <Card>
            <CardHeader>
              <CardTitle>Pay via Razorpay</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600">Secure payment via Razorpay</p>
              <Button 
                onClick={handleRazorpayPayment}
                className="w-full bg-blue-600 hover:bg-blue-700"
                disabled={!amount}
              >
                Pay with Razorpay
              </Button>
            </CardContent>
          </Card>

          {/* UPI Payment */}
          <Card>
            <CardHeader>
              <CardTitle>UPI Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {paymentSettings?.upiId ? (
                <>
                  <p className="text-gray-600">UPI ID: {paymentSettings.upiId}</p>
                  <Button 
                    onClick={handleUPIPayment}
                    className="w-full bg-green-600 hover:bg-green-700"
                    disabled={!amount}
                  >
                    Pay via UPI
                  </Button>
                </>
              ) : (
                <p className="text-gray-500">UPI payment not configured</p>
              )}
            </CardContent>
          </Card>

          {/* Bank Transfer */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Bank Transfer</CardTitle>
            </CardHeader>
            <CardContent>
              {paymentSettings?.bankDetails?.accountNumber ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Account Holder</Label>
                    <p className="font-medium">{paymentSettings.bankDetails.accountHolderName}</p>
                  </div>
                  <div>
                    <Label>Account Number</Label>
                    <p className="font-medium">{paymentSettings.bankDetails.accountNumber}</p>
                  </div>
                  <div>
                    <Label>IFSC Code</Label>
                    <p className="font-medium">{paymentSettings.bankDetails.ifscCode}</p>
                  </div>
                  <div>
                    <Label>Bank Name</Label>
                    <p className="font-medium">{paymentSettings.bankDetails.bankName}</p>
                  </div>
                  {paymentSettings.bankDetails.qrCodeUrl && (
                    <div className="col-span-full text-center">
                      <img 
                        src={paymentSettings.bankDetails.qrCodeUrl} 
                        alt="QR Code" 
                        className="h-48 w-48 mx-auto border rounded-lg"
                      />
                      <p className="text-sm text-gray-600 mt-2">Scan QR Code to Pay</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-500">Bank details not configured</p>
              )}
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentPage;