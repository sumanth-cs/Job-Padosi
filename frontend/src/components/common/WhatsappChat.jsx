import { FaWhatsapp } from "react-icons/fa";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
 

const WhatsAppChat = () => {
  
  const openWhatsApp = () => {
    // Replace with your WhatsApp number (include country code without +)
    const phoneNumber = "1234567890"; 
    // Optional: Add default message
    const message = "Hello, I would like to inquire about your services.";
    window.open(
      `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  };

  return (
    <div className="fixed bottom-28 right-6 z-50">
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
