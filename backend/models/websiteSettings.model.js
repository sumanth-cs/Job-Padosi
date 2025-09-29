import mongoose from 'mongoose';

const websiteSettingsSchema = new mongoose.Schema({
  contactEmail: {
    type: String,
    default: 'info@jobpadosi.com'
  },
  contactPhone: {
    type: String,
    default: '+91 123 456 7890'
  },
  contactAddress: {
    type: String,
    default: '123 Job Street, Bengaluru, Karnataka, India'
  },
  socialMedia: {
    facebook: { type: String, default: 'https://facebook.com/jobpadosi' },
    twitter: { type: String, default: 'https://twitter.com/jobpadosi' },
    instagram: { type: String, default: 'https://instagram.com/jobpadosi' },
    linkedin: { type: String, default: 'https://linkedin.com/company/jobpadosi' },
    youtube: { type: String, default: 'https://youtube.com/channel/jobpadosi' }
  },
  headerSettings: {
    showContactInfo: { type: Boolean, default: true },
    showSocialMedia: { type: Boolean, default: true }
  }
}, { timestamps: true });

// Create or get singleton
websiteSettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

export default mongoose.model('WebsiteSettings', websiteSettingsSchema);