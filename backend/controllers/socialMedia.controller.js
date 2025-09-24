import SocialMediaConfig from '../models/socialMediaConfig.model.js';

export const getSocialMediaConfig = async (req, res) => {
  try {
    const config = await SocialMediaConfig.getConfig();
    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error fetching social media config:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching social media configuration'
    });
  }
};

export const updateSocialMediaConfig = async (req, res) => {
  try {
    const { whatsappNumber, whatsappMessage, socialLinks } = req.body;
    
    let config = await SocialMediaConfig.findOne();
    
    if (!config) {
      config = new SocialMediaConfig({
        whatsappNumber,
        whatsappMessage,
        socialLinks,
        updatedBy: req.user.id
      });
    } else {
      config.whatsappNumber = whatsappNumber || config.whatsappNumber;
      config.whatsappMessage = whatsappMessage || config.whatsappMessage;
      config.socialLinks = socialLinks || config.socialLinks;
      config.updatedBy = req.user.id;
    }
    
    await config.save();
    
    res.json({
      success: true,
      message: 'Social media configuration updated successfully',
      data: config
    });
  } catch (error) {
    console.error('Error updating social media config:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating social media configuration'
    });
  }
};