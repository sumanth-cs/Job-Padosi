import WebsiteSettings from '../models/websiteSettings.model.js';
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

export const getWebsiteSettings = async (req, res) => {
  try {
    const settings = await WebsiteSettings.getSettings();
    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Error fetching website settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching website settings'
    });
  }
};

export const updateWebsiteSettings = async (req, res) => {
  try {
    const {
      contactEmail,
      contactPhone,
      contactAddress,
      socialMedia,
      headerSettings
    } = req.body;

    let settings = await WebsiteSettings.getSettings();

    // Update fields if provided
    if (contactEmail !== undefined) settings.contactEmail = contactEmail;
    if (contactPhone !== undefined) settings.contactPhone = contactPhone;
    if (contactAddress !== undefined) settings.contactAddress = contactAddress;
    if (socialMedia !== undefined) settings.socialMedia = { ...settings.socialMedia, ...socialMedia };
    if (headerSettings !== undefined) settings.headerSettings = { ...settings.headerSettings, ...headerSettings };

    await settings.save();

    res.json({
      success: true,
      message: 'Website settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error updating website settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating website settings'
    });
  }
};