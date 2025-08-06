import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from '../ui/sonner';
import { updateProfile } from '../../api/profiles';
import { uploadFile, getFileUrl } from '../../lib/appwrite/storage';
import { useAuth } from '../../hooks/useAuth';

function CompanyProfileForm({ profile, showDetails = false }) {
  const [formData, setFormData] = useState({
    companyName: profile?.companyName || '',
    companyLogoUrl: profile?.companyLogoUrl || '',
    description: profile?.description || '',
    industry: profile?.industry || '',
    size: profile?.size || '',
    website: profile?.website || '',
    socialLinks: {
      linkedin: profile?.socialLinks?.linkedin || '',
      twitter: profile?.socialLinks?.twitter || '',
    },
    tags: profile?.tags || [],
  });
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { token } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('socialLinks.')) {
      const key = name.split('.')[1];
      setFormData({
        ...formData,
        socialLinks: { ...formData.socialLinks, [key]: value },
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSelectChange = (name) => (value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleTagsChange = (value) => {
    setFormData({ ...formData, tags: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      let companyLogoUrl = formData.companyLogoUrl;
      if (file) {
        if (!['image/png', 'image/jpeg'].includes(file.type)) {
          throw new Error('Only PNG or JPEG files are allowed');
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error('File size must be less than 5MB');
        }
        const fileId = await uploadFile(file, 'logos');
        companyLogoUrl = await getFileUrl(fileId);
      }
      const data = { ...formData, companyLogoUrl };
      await updateProfile(data, token);
      toast.success('Profile Updated', {
        description: 'Your company profile has been updated successfully.',
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error('Failed to update profile', {
        description: error.message || 'An error occurred while updating the profile.',
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      {!showDetails ? (
        <>
          <div>
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              placeholder="Enter company name"
              required
            />
          </div>
          <div>
            <Label htmlFor="logo">Company Logo (PNG/JPEG, max 5MB)</Label>
            <Input
              id="logo"
              type="file"
              accept="image/png,image/jpeg"
              onChange={(e) => setFile(e.target.files[0])}
            />
            {formData.companyLogoUrl && (
              <a href={formData.companyLogoUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                View Current Logo
              </a>
            )}
          </div>
        </>
      ) : (
        <>
          <div>
            <Label htmlFor="description">Company Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your company"
              required
            />
          </div>
          <div>
            <Label htmlFor="industry">Industry</Label>
            <Select onValueChange={handleSelectChange('industry')} defaultValue={formData.industry}>
              <SelectTrigger>
                <SelectValue placeholder="Select industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="it-services">IT Services & Consulting</SelectItem>
                <SelectItem value="banking">Banking</SelectItem>
                <SelectItem value="software-product">Software Product</SelectItem>
                <SelectItem value="financial-services">Financial Services</SelectItem>
                <SelectItem value="analytics">Analytics</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
                <SelectItem value="hr">Human Resources</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="size">Company Size</Label>
            <Select onValueChange={handleSelectChange('size')} defaultValue={formData.size}>
              <SelectTrigger>
                <SelectValue placeholder="Select company size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1-10">1-10 employees</SelectItem>
                <SelectItem value="11-50">11-50 employees</SelectItem>
                <SelectItem value="51-200">51-200 employees</SelectItem>
                <SelectItem value="201-500">201-500 employees</SelectItem>
                <SelectItem value="501+">501+ employees</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="tags">Company Tags</Label>
            <Select
              multiple
              value={formData.tags}
              onValueChange={handleTagsChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select company tags" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unicorn">Unicorn</SelectItem>
                <SelectItem value="mnc">MNC</SelectItem>
                <SelectItem value="startup">Startup</SelectItem>
                <SelectItem value="product-based">Product Based</SelectItem>
                <SelectItem value="internet">Internet</SelectItem>
                <SelectItem value="top">Top Companies</SelectItem>
                <SelectItem value="it">IT Companies</SelectItem>
                <SelectItem value="fintech">Fintech Companies</SelectItem>
                <SelectItem value="sponsored">Sponsored Companies</SelectItem>
                <SelectItem value="featured">Featured Companies</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="e.g., https://company.com"
            />
          </div>
          <div>
            <Label htmlFor="socialLinks.linkedin">LinkedIn</Label>
            <Input
              id="socialLinks.linkedin"
              name="socialLinks.linkedin"
              value={formData.socialLinks.linkedin}
              onChange={handleChange}
              placeholder="e.g., https://linkedin.com/company"
            />
          </div>
          <div>
            <Label htmlFor="socialLinks.twitter">Twitter</Label>
            <Input
              id="socialLinks.twitter"
              name="socialLinks.twitter"
              value={formData.socialLinks.twitter}
              onChange={handleChange}
              placeholder="e.g., https://twitter.com/company"
            />
          </div>
        </>
      )}
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? 'Updating...' : 'Update Profile'}
      </Button>
    </motion.form>
  );
}

export default CompanyProfileForm;