import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getServices, defaultServices } from '@/api/resources';
import { redirectToWhatsApp } from '@/utils/whatsapp';

const CareerTips = () => {
  const { data: servicesData, isLoading, error } = useQuery({
    queryKey: ['services'],
    queryFn: getServices,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Use dynamic data or fallback to defaults
  const services = servicesData?.services || defaultServices;

  const tips = [
    {
      title: 'Training Programs',
      description: 'Enhance your skills with our industry-relevant training programs.',
      link: '/services/training',
      count: services.training?.length || 3
    },
    {
      title: 'Interview Preparation',
      description: 'Ace your next interview with comprehensive preparation services.',
      link: '/services/interview-preparation',
      count: services['interview-preparation']?.length || 3
    },
    {
      title: 'Internship Opportunities',
      description: 'Kickstart your career with hands-on internship experience.',
      link: '/services/internship',
      count: services.internship?.length || 3
    }
  ];

  return (
    <section className="py-6 bg-secondary/10">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <h2 className="text-2xl font-bold text-center mb-2">Career Development Services</h2>
          <p className="text-muted-foreground text-center mb-8">
            Boost your career with our comprehensive training and development programs
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tips.map((tip, i) => (
              <motion.div
                key={tip.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full flex flex-col hover:shadow-lg transition-shadow duration-300">
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center justify-between">
                      {tip.title}
                      <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded-full">
                        {tip.count} Programs
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-muted-foreground mb-4">{tip.description}</p>
                    <Button 
                      className="w-full"
                      onClick={() => redirectToWhatsApp(`Hello, I'm interested in exploring ${tip.title} programs`)}
                    >
                      Explore Programs
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          {/* Additional Resources Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            viewport={{ once: true }}
            className="mt-12"
          >
            <h3 className="text-xl font-bold text-center mb-6">Additional Career Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <h4 className="font-semibold mb-2">Resume Writing Tips</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Learn how to craft a resume that stands out
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/resources?category=resume-tips">Learn More</Link>
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <h4 className="font-semibold mb-2">Career Growth</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Strategies for advancing your professional career
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/resources?category=career-growth">Learn More</Link>
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <h4 className="font-semibold mb-2">Job Search Guide</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Effective techniques for finding your dream job
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/resources">Explore Resources</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
export default CareerTips;