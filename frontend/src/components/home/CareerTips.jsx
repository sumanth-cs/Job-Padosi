import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';

// Career tips section with resource links
function CareerTips() {
  const tips = [
    {
      title: 'Resume Tips',
      description: 'Learn how to craft a winning resume.',
      link: '/resources?category=resume tips',
    },
    {
      title: 'Interview Guides',
      description: 'Prepare for your next interview with confidence.',
      link: '/resources?category=interview guides',
    },
  ];

  return (
    <section className="py-12 px-4 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto"
      >
        <h2 className="text-3xl font-bold text-primary mb-6">Career Tips</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tips.map((tip, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">{tip.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{tip.description}</p>
                  <Link to={tip.link}>
                    <Button variant="outline">Learn More</Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

export default CareerTips;