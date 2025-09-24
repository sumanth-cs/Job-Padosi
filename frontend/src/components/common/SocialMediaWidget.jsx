import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  MessageCircle, 
  X, 
  Send, 
  Home, 
  Bell,
  ExternalLink
} from 'lucide-react';
import { FaWhatsapp } from "react-icons/fa";
import { useLocation } from 'react-router-dom';

const SocialMediaWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const widgetRef = useRef(null);
  const buttonRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    fetchSocialMediaConfig();
  }, []);

  // Check if we're on admin pages for mobile
  const isAdminPage = pathname.startsWith('/admin');

  // Add click outside functionality
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isOpen &&
        widgetRef.current && 
        !widgetRef.current.contains(event.target) &&
        buttonRef.current && 
        !buttonRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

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
      const message = encodeURIComponent(config.whatsappMessage || 'Hello, I would like to know more about job updates');
      window.open(`https://wa.me/${config.whatsappNumber}?text=${message}`, '_blank');
    }
  };

  const handleLinkClick = (url) => {
    if (url.startsWith('http')) {
      window.open(url, '_blank');
    } else {
      // Internal route navigation
      window.location.href = url;
    }
    setIsOpen(false); // Close panel after clicking a link
  };

  if (loading) return null;

  return (
    <>
      {/* Floating Button */}
      <motion.div
        ref={buttonRef}
        className={`fixed ${isAdminPage ? 'bottom-40' : 'bottom-28'} right-6 z-50`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-full w-12 h-12 shadow-lg bg-green-500 hover:bg-green-600 text-white relative"
        >
          <AnimatePresence>
            {!isOpen ? (
              <motion.div
                initial={{ rotate: 0, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                exit={{ rotate: 180, scale: 0 }}
                transition={{ duration: 0.2 }}
              >
                <MessageCircle className="w-6 h-6" />
              </motion.div>
            ) : (
              <motion.div
                initial={{ rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                exit={{ rotate: 180, scale: 0 }}
                transition={{ duration: 0.2 }}
              >
                <X className="w-6 h-6" />
              </motion.div>
            )}
          </AnimatePresence>
        </Button>
      </motion.div>

      {/* Social Media Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={widgetRef}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3, type: "spring" }}
            className={`fixed ${isAdminPage ? 'bottom-40' : 'bottom-28'} right-6 z-40 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700`}
          >
            <div className="p-4">
              <h3 className="font-semibold text-lg mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Job Updates
              </h3>
              
              <div className="space-y-3">
                {/* WhatsApp Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={openWhatsApp}
                  className="w-full flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
                >
                  <FaWhatsapp className="w-5 h-5" />
                  <span className="flex-1 text-left">Join our WhatsApp</span>
                  <ExternalLink className="w-4 h-4" />
                </motion.button>

                {/* Dynamic Social Links */}
                {config?.socialLinks?.filter(link => link.isActive).map((link, index) => (
                  <motion.button
                    key={link._id || index}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleLinkClick(link.url)}
                    className="w-full flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <span className="text-lg">{link.icon}</span>
                    <span className="flex-1 text-left">{link.title}</span>
                    <ExternalLink className="w-4 h-4" />
                  </motion.button>
                ))}

                {/* Additional Static Links */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleLinkClick('https://t.me/jobpadosi')}
                  className="w-full flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                >
                  <Send className="w-5 h-5" />
                  <span className="flex-1 text-left">Telegram Channel</span>
                  <ExternalLink className="w-4 h-4" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleLinkClick('/work-from-home-jobs')}
                  className="w-full flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                >
                  <Home className="w-5 h-5" />
                  <span className="flex-1 text-left">Work from Home</span>
                </motion.button>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  Stay updated with latest jobs!
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SocialMediaWidget;