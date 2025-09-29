import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/sonner';
import { useAuth } from '@/hooks/useAuth';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminMobileNav from '@/components/admin/AdminMobileNav';
import { useWebsiteSettings } from '@/contexts/WebsiteSettingsContext';

const WebsiteSettings = () => {
  const { user } = useAuth();
  const { settings, updateSettings, loading } = useWebsiteSettings();
  const [formData, setFormData] = useState({
    contactEmail: '',
    contactPhone: '',
    contactAddress: '',
    socialMedia: {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: '',
      youtube: ''
    },
    headerSettings: {
      showContactInfo: true,
      showSocialMedia: true
    }
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        contactEmail: settings.contactEmail || '',
        contactPhone: settings.contactPhone || '',
        contactAddress: settings.contactAddress || '',
        socialMedia: settings.socialMedia || {},
        headerSettings: settings.headerSettings || {}
      });
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateSettings(formData);
      if (result.success) {
        toast.success('Website settings updated successfully');
      } else {
        toast.error('Failed to update settings', { description: result.error });
      }
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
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
            Website Settings
          </h1>

          {loading ? (
            <div className="text-center">Loading...</div>
          ) : (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Contact Email</Label>
                    <Input
                      value={formData.contactEmail}
                      onChange={(e) => setFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
                      placeholder="Contact email"
                    />
                  </div>
                  <div>
                    <Label>Contact Phone</Label>
                    <Input
                      value={formData.contactPhone}
                      onChange={(e) => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                      placeholder="Contact phone"
                    />
                  </div>
                  <div>
                    <Label>Contact Address</Label>
                    <Input
                      value={formData.contactAddress}
                      onChange={(e) => setFormData(prev => ({ ...prev, contactAddress: e.target.value }))}
                      placeholder="Contact address"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Social Media Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(formData.socialMedia).map(([platform, url]) => (
                    <div key={platform}>
                      <Label className="capitalize">{platform}</Label>
                      <Input
                        value={url}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          socialMedia: { ...prev.socialMedia, [platform]: e.target.value }
                        }))}
                        placeholder={`${platform} URL`}
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Header Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Show Contact Info in Header</Label>
                    <Switch
                      checked={formData.headerSettings.showContactInfo}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        headerSettings: { ...prev.headerSettings, showContactInfo: checked }
                      }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Show Social Media in Header</Label>
                    <Switch
                      checked={formData.headerSettings.showSocialMedia}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        headerSettings: { ...prev.headerSettings, showSocialMedia: checked }
                      }))}
                    />
                  </div>
                </CardContent>
              </Card>

              <Button onClick={handleSave} disabled={saving} className="w-full">
                {saving ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          )}
        </motion.div>
      </div>
      <AdminMobileNav />
    </div>
  );
};

export default WebsiteSettings;