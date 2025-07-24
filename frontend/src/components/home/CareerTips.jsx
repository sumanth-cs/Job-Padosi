// frontend/src/components/home/CareerTips.jsx
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const tips = [
  {
    title: 'Resume Writing Tips',
    description: 'Learn how to craft a resume that stands out to employers and gets you interviews.',
    link: '/resources?category=resume',
  },
  {
    title: 'Interview Preparation',
    description: 'Master the art of interviewing with our comprehensive guide to common questions and strategies.',
    link: '/resources?category=interview',
  },
  {
    title: 'Career Growth',
    description: 'Discover how to advance your career and achieve your professional goals.',
    link: '/resources?category=career-growth',
  },
];

const CareerTips = () => {
  return (
    <section className="py-12 bg-background">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <h2 className="text-2xl font-bold text-center mb-8">Career Resources</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tips.map((tip, i) => (
              <motion.div
                key={tip.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-lg">{tip.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-muted-foreground">{tip.description}</p>
                  </CardContent>
                  <div className="p-4 pt-0">
                    <Button asChild variant="link" className="px-0 text-primary">
                      <Link to={tip.link}>Learn More</Link>
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CareerTips;