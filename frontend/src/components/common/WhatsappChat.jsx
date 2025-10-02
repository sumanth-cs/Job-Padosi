import { FaWhatsapp } from "react-icons/fa";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useLocation } from 'react-router-dom';

const WhatsAppChat = () => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const { pathname } = useLocation();

  // Check if we're on admin pages for mobile
  const isAdminPage = pathname.startsWith('/admin');

  useEffect(() => {
    fetchSocialMediaConfig();
  }, []);

  const fetchSocialMediaConfig = async () => {
    try {
      const response = await fetch('/api/social-media');
      const data = await response.json();
      if (data.success) {
        setConfig(data.data);
      }
    } catch (error) {
      console.error('Error fetching social media config:', error);
    } finally {
      setLoading(false);
    }
  };

  const openWhatsApp = () => {
    if (config?.whatsappNumber) {
      const message = encodeURIComponent(
        config.whatsappMessage || 
        "Hello, I would like to inquire about your services."
      );
      window.open(`https://wa.me/${config.whatsappNumber}?text=${message}`, '_blank');
    } else {
      // Fallback to default number if no number is configured
      const fallbackNumber = "1234567890";
      const message = "Hello, I would like to inquire about your services.";
      window.open(
        `https://wa.me/${fallbackNumber}?text=${encodeURIComponent(message)}`,
        "_blank"
      );
    }
  };

  if (loading) return null;

  // Don't render if no WhatsApp number is configured
  if (!config?.whatsappNumber) {
    return null;
  }

  return (
    <div className={`fixed  ${isAdminPage ? 'bottom-56' : 'bottom-44'} right-6 z-50`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Button
          onClick={openWhatsApp}
          variant="outline"
          size="icon"
          className="rounded-full w-12 h-12 shadow-lg bg-[#25D366] hover:bg-[#69be6a] text-white"
          aria-label="Chat on WhatsApp"
        >
          <FaWhatsapp style={{ width: '25px', height: '25px' }} />
        </Button>
      </motion.div>
    </div>
  );
};

export default WhatsAppChat;