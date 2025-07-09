import { motion } from 'framer-motion';

// Reusable loading spinner component
function Loading() {
  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center bg-background/80"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
    </motion.div>
  );
}

export default Loading;