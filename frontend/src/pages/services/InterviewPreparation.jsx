import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Video, Users, BookOpen, Trophy } from "lucide-react";

const InterviewPreparation = () => {
  const services = [
    {
      title: "Mock Interviews",
      description: "Practice with industry experts and get detailed feedback",
      icon: Users,
      features: ["Technical Interviews", "HR Interviews", "Real-time Feedback"]
    },
    {
      title: "Video Courses",
      description: "Comprehensive video courses on interview techniques",
      icon: Video,
      features: ["Technical Questions", "Behavioral Questions", "Company-specific Prep"]
    },
    {
      title: "Study Materials",
      description: "Curated study materials and question banks",
      icon: BookOpen,
      features: ["PDF Guides", "Practice Questions", "Solution Explanations"]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Interview Preparation</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Ace your next interview with our comprehensive preparation services and expert guidance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {services.map((service, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300 text-center">
              <CardHeader>
                <div className="flex justify-center mb-4">
                  <service.icon className="w-12 h-12 text-blue-500" />
                </div>
                <CardTitle className="text-2xl">{service.title}</CardTitle>
                <CardDescription className="text-lg">{service.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="text-gray-700">✓ {feature}</li>
                  ))}
                </ul>
                <Button>Get Started</Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="max-w-4xl mx-auto bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <CardHeader>
            <CardTitle className="text-3xl text-center flex items-center justify-center gap-2">
              <Trophy className="w-8 h-8" />
              Success Stories
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-xl mb-4">
                "The mock interviews helped me gain confidence and I landed my dream job at Google!"
              </p>
              <p className="text-lg font-semibold">- Sarah Johnson</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default InterviewPreparation;