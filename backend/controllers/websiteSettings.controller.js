import PaymentConfig from '../models/paymentConfig.model.js';

export const getPaymentSettings = async (req, res) => {
  try {
    const paymentConfig = await PaymentConfig.getConfig();
    
    res.json({
      success: true,
      data: paymentConfig
    });
  } catch (error) {
    console.error('Error fetching payment settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment settings'
    });
  }
};

export const updatePaymentSettings = async (req, res) => {
  try {
    const { razorpayLink, upiId, bankDetails, paymentMethod } = req.body;
    
    let paymentConfig = await PaymentConfig.getConfig();
    
    // Update fields
    paymentConfig.razorpayLink = razorpayLink !== undefined ? razorpayLink : paymentConfig.razorpayLink;
    paymentConfig.upiId = upiId !== undefined ? upiId : paymentConfig.upiId;
    paymentConfig.bankDetails = bankDetails !== undefined ? bankDetails : paymentConfig.bankDetails;
    paymentConfig.paymentMethod = paymentMethod !== undefined ? paymentMethod : paymentConfig.paymentMethod;
    
    await paymentConfig.save();
    
    res.json({
      success: true,
      message: 'Payment settings updated successfully',
      data: paymentConfig
    });
  } catch (error) {
    console.error('Error updating payment settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating payment settings'
    });
  }
};