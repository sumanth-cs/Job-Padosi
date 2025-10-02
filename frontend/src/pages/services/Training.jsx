import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle, Clock, Users, Target } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getServices, defaultServices } from "@/api/resources";
import { redirectToWhatsApp } from "@/utils/whatsapp";

const Training = () => {
  const {
    data: servicesData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["services"],
    queryFn: getServices,
    staleTime: 5 * 60 * 1000,
  });

  const trainingPrograms =
    servicesData?.services?.training || defaultServices.training;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Loading Training Programs...
            </h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[...Array(3)].map((_, index) => (
              <Card key={index} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-gray-300 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded"></div>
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Professional Training Programs
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Enhance your skills with our industry-relevant training programs and
            boost your career prospects.
          </p>
        </div>
        
        {/* Get Started Button */}
        <div className="text-center mb-8">
          <Button 
            onClick={() => redirectToWhatsApp('Hello, I would like to get started with training programs')}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
          >
            Get Started with Training
          </Button>
        </div>

        <Card className="max-w-4xl mx-auto gap-8 mb-12">
          <CardHeader>
            <CardTitle className="text-3xl text-center">
              Why Choose Our Training?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(
                trainingPrograms[0]?.metadata?.features || [
                  "Industry Expert Trainers",
                  "Hands-on Projects",
                  "Career Guidance",
                  "Certificate of Completion",
                ]
              ).map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                  <span className="text-lg">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {trainingPrograms.map((program, index) => (
            <Card
              key={program._id}
              className="hover:shadow-lg transition-shadow duration-300"
            >
              <CardHeader>
                <CardTitle className="text-2xl">{program.title}</CardTitle>
                <CardDescription className="text-lg">
                  {program.content}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-500" />
                    <span className="text-gray-700">
                      Duration: {program.metadata?.duration || "Flexible"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-green-500" />
                    <span className="text-gray-700">
                      Students: {program.metadata?.students || "100+"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-red-500" />
                    <span className="text-gray-700">
                      Level: {program.metadata?.level || "All Levels"}
                    </span>
                  </div>
                </div>
                <Button 
                  className="w-full"
                  onClick={() => redirectToWhatsApp(`Hello, I'm interested in enrolling in ${program.title} training program`)}
                >
                  Enroll Now
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
export default Training;