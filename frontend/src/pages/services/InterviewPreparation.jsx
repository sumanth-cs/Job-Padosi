import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Video, Users, BookOpen, Trophy } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import { getServices, defaultServices } from '@/api/resources';
import { redirectToWhatsApp } from "@/utils/whatsapp";

const InterviewPreparation = () => {
  const { data: servicesData, isLoading, error } = useQuery({
    queryKey: ['services'],
    queryFn: getServices,
    staleTime: 5 * 60 * 1000,
  });

  const interviewServices = servicesData?.services?.['interview-preparation'] || defaultServices['interview-preparation'];

  // Icon mapping for dynamic icons
  const iconMap = {
    Users: Users,
    Video: Video,
    BookOpen: BookOpen
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Loading Interview Preparation Services...</h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[...Array(3)].map((_, index) => (
              <Card key={index} className="animate-pulse text-center">
                <CardHeader>
                  <div className="h-12 w-12 bg-gray-300 rounded-full mx-auto mb-4"></div>
                  <div className="h-6 bg-gray-300 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Interview Preparation</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Ace your next interview with our comprehensive preparation services and expert guidance.
          </p>
        </div>

        {/* Add Get Started Button */}
        <div className="text-center mb-8">
          <Button 
            onClick={() => redirectToWhatsApp('Hello, I would like to get started with interview preparation services')}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
          >
            Get Started with Interview Prep
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {interviewServices.map((service, index) => {
            const IconComponent = iconMap[service.metadata?.icon] || Users;
            return (
              <Card key={service._id || index} className="hover:shadow-lg transition-shadow duration-300 text-center">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <IconComponent className="w-12 h-12 text-blue-500" />
                  </div>
                  <CardTitle className="text-2xl">{service.title}</CardTitle>
                  <CardDescription className="text-lg">{service.content}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6">
                    {(service.metadata?.features || ['Professional guidance', 'Expert feedback', 'Comprehensive preparation']).map((feature, idx) => (
                      <li key={idx} className="text-gray-700">✓ {feature}</li>
                    ))}
                  </ul>
                  <Button 
                    onClick={() => redirectToWhatsApp(`Hello, I'm interested in ${service.title} interview preparation service`)}
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
export default InterviewPreparation;