import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';

// Welcome component for Job Padosi landing page
function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="max-w-md mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">
              Welcome to Job Padosi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-gray-600">
              Your premium job portal for finding and posting jobs with a modern, professional experience.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default App;