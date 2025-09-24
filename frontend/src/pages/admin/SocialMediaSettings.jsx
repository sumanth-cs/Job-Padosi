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

const SocialMediaSettings = () => {
  const { user, token } = useAuth();
  const [config, setConfig] = useState({
    whatsappNumber: '',
    whatsappMessage: '',
    socialLinks: []
  });
  const [newLink, setNewLink] = useState({ title: '', url: '', icon: '🔗' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchConfig();
    }
  }, [user]);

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
      } else {
        throw new Error(data.message || 'Failed to update settings');
      }
    } catch (error) {
      toast.error('Error updating settings', { description: error.message });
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
            Social Media Settings
          </h1>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>WhatsApp Configuration</CardTitle>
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Social Media Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Current Links</Label>
                <div className="space-y-3 mt-2">
                  {config.socialLinks.map((link, index) => (
                    <div key={index} className="border rounded-lg p-3 space-y-3 md:space-y-0">
                      {/* Mobile: Stack inputs vertically, Desktop: Horizontal layout */}
                      <div className="grid grid-cols-1 md:grid-cols-[80px_1fr_1fr_auto] gap-3 items-center">
                        {/* Icon Input */}
                        <div className="md:col-span-1">
                          <Label htmlFor={`icon-${index}`} className="text-xs md:text-sm">Icon</Label>
                          <Input 
                            id={`icon-${index}`}
                            value={link.icon} 
                            onChange={(e) => {
                              const newLinks = [...config.socialLinks];
                              newLinks[index].icon = e.target.value;
                              setConfig(prev => ({ ...prev, socialLinks: newLinks }));
                            }} 
                            placeholder="🔗" 
                            className="w-full"
                          />
                        </div>
                        
                        {/* Title Input */}
                        <div className="md:col-span-1">
                          <Label htmlFor={`title-${index}`} className="text-xs md:text-sm">Title</Label>
                          <Input 
                            id={`title-${index}`}
                            value={link.title} 
                            onChange={(e) => {
                              const newLinks = [...config.socialLinks];
                              newLinks[index].title = e.target.value;
                              setConfig(prev => ({ ...prev, socialLinks: newLinks }));
                            }} 
                            placeholder="Title" 
                            className="w-full"
                          />
                        </div>
                        
                        {/* URL Input */}
                        <div className="md:col-span-1">
                          <Label htmlFor={`url-${index}`} className="text-xs md:text-sm">URL</Label>
                          <Input 
                            id={`url-${index}`}
                            value={link.url} 
                            onChange={(e) => {
                              const newLinks = [...config.socialLinks];
                              newLinks[index].url = e.target.value;
                              setConfig(prev => ({ ...prev, socialLinks: newLinks }));
                            }} 
                            placeholder="URL" 
                            className="w-full"
                          />
                        </div>
                        
                        {/* Remove Button */}
                        <div className="md:col-span-1 flex justify-end md:justify-start pt-1 md:pt-0">
                          <Button
                            type="button"
                            variant="destructive"
                            onClick={() => removeLink(index)}
                            size="sm"
                            className="w-full md:w-auto"
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {config.socialLinks.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No links added yet.</p>
                  )}
                </div>
              </div>
              
              <div className="border-t pt-4">
                <Label>Add New Link</Label>
                
                {/* Add New Link Form - Stack on mobile, horizontal on desktop */}
                <div className="mt-3 space-y-3 md:space-y-0">
                  {/* Mobile: Vertical layout */}
                  <div className="md:hidden space-y-3">
                    <div>
                      <Label htmlFor="new-icon" className="text-sm">Icon</Label>
                      <Input 
                        id="new-icon"
                        value={newLink.icon} 
                        onChange={(e) => setNewLink(prev => ({ ...prev, icon: e.target.value }))} 
                        placeholder="🔗" 
                        className="w-full"
                      />
                    </div>
                    <div>
                      <Label htmlFor="new-title" className="text-sm">Title</Label>
                      <Input 
                        id="new-title"
                        value={newLink.title} 
                        onChange={(e) => setNewLink(prev => ({ ...prev, title: e.target.value }))} 
                        placeholder="Title" 
                        className="w-full"
                      />
                    </div>
                    <div>
                      <Label htmlFor="new-url" className="text-sm">URL</Label>
                      <Input 
                        id="new-url"
                        value={newLink.url} 
                        onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))} 
                        placeholder="URL" 
                        className="w-full"
                      />
                    </div>
                    <Button 
                      onClick={addLink} 
                      disabled={!newLink.title || !newLink.url}
                      className="w-full"
                    >
                      Add Link
                    </Button>
                  </div>
                  
                  {/* Desktop: Horizontal layout */}
                  <div className="hidden md:flex gap-2 items-end">
                    <div className="flex-1">
                      <Label htmlFor="new-icon-desktop" className="text-sm">Icon</Label>
                      <Input 
                        id="new-icon-desktop"
                        value={newLink.icon} 
                        onChange={(e) => setNewLink(prev => ({ ...prev, icon: e.target.value }))} 
                        placeholder="🔗" 
                        className="w-full"
                      />
                    </div>
                    <div className="flex-1">
                      <Label htmlFor="new-title-desktop" className="text-sm">Title</Label>
                      <Input 
                        id="new-title-desktop"
                        value={newLink.title} 
                        onChange={(e) => setNewLink(prev => ({ ...prev, title: e.target.value }))} 
                        placeholder="Title" 
                        className="w-full"
                      />
                    </div>
                    <div className="flex-1">
                      <Label htmlFor="new-url-desktop" className="text-sm">URL</Label>
                      <Input 
                        id="new-url-desktop"
                        value={newLink.url} 
                        onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))} 
                        placeholder="URL" 
                        className="w-full"
                      />
                    </div>
                    <Button 
                      onClick={addLink} 
                      disabled={!newLink.title || !newLink.url}
                      className="whitespace-nowrap"
                    >
                      Add Link
                    </Button>
                  </div>
                </div>
              </div>

              <Button onClick={updateConfig} disabled={loading} className="w-full">
                {loading ? 'Saving...' : 'Save Settings'}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
      <AdminMobileNav />
    </div>
  );
};

export default SocialMediaSettings;