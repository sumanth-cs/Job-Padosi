import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowUp } from 'lucide-react';
import { FaWhatsapp } from "react-icons/fa";
import { useLocation } from 'react-router-dom';
import SocialMediaWidget from './SocialMediaWidget';

const FloatingButtons = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isSocialWidgetOpen, setIsSocialWidgetOpen] = useState(false);
  const { pathname } = useLocation();

  // Check if we're on admin pages for mobile
  const isAdminPage = pathname.startsWith('/admin');

  // Show/hide scroll to top button based on scroll
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const baseBottom = isAdminPage ? 'bottom-24' : 'bottom-6';

  return (
    <>
      {/* Social Media Widget */}
      <SocialMediaWidget 
        isOpen={isSocialWidgetOpen} 
        setIsOpen={setIsSocialWidgetOpen} 
      />

      {/* WhatsApp Chat Button - TOP */}
      <motion.div
        className={`fixed ${isAdminPage ? 'bottom-40' : 'bottom-28'} right-6 z-50`}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Button
          onClick={() => {
            // This will use the dynamic WhatsApp number from SocialMediaWidget config
            const widgetButton = document.querySelector('[data-whatsapp-button]');
            if (widgetButton) {
              widgetButton.click();
            }
          }}
          variant="outline"
          size="icon"
          className="rounded-full w-12 h-12 shadow-lg bg-[#25D366] hover:bg-[#69be6a] text-white"
          aria-label="Chat on WhatsApp"
        >
          <FaWhatsapp style={{ width: '25px', height: '25px' }} />
        </Button>
      </motion.div>

      {/* Scroll to Top Button - BOTTOM */}
      <div className={`fixed ${baseBottom} right-6 z-50`}>
        <AnimatePresence>
          {isVisible && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.9 }}
              transition={{
                type: "spring",
                damping: 10,
                stiffness: 100,
              }}
            >
              <Button
                onClick={handleScrollToTop}
                variant="outline"
                size="icon"
                className="rounded-full w-12 h-12 shadow-lg bg-black hover:bg-primary text-white"
                aria-label="Scroll to top"
              >
                <ArrowUp className="w-5 h-5" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default FloatingButtons;