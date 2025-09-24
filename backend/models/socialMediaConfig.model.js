import mongoose from 'mongoose';

const socialMediaLinkSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  url: {
    type: String,
    required: [true, 'URL is required'],
    trim: true
  },
  icon: {
    type: String,
    default: '🔗'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  }
});

const socialMediaConfigSchema = new mongoose.Schema({
  whatsappNumber: {
    type: String,
    default: '+1234567890'
  },
  whatsappMessage: {
    type: String,
    default: 'Hello, I would like to know more about job updates'
  },
  socialLinks: [socialMediaLinkSchema],
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Create default configuration if none exists
socialMediaConfigSchema.statics.getConfig = async function() {
  let config = await this.findOne();
  if (!config) {
    config = await this.create({
      whatsappNumber: '+1234567890',
      whatsappMessage: 'Hello, I would like to know more about job updates',
      socialLinks: [
        {
          title: 'Join our WhatsApp',
          url: 'https://chat.whatsapp.com/yourlink',
          icon: '💬',
          order: 1
        },
        {
          title: 'Telegram Job Updates',
          url: 'https://t.me/yourchannel',
          icon: '📢',
          order: 2
        },
        {
          title: 'Work from Home Updates',
          url: '/work-from-home-jobs',
          icon: '🏠',
          order: 3
        }
      ]
    });
  }
  return config;
};

export default mongoose.model('SocialMediaConfig', socialMediaConfigSchema);