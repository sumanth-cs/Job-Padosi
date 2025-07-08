import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Link } from 'react-router-dom';

// Placeholder 404 Not Found page for Job Padosi
function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="max-w-md mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">
              404 - Page Not Found
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-gray-600">
              The page you’re looking for doesn’t exist.
            </p>
            <Link
              to="/"
              className="mt-4 inline-block w-full text-center text-primary hover:underline"
            >
              Return to Home
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default NotFound;