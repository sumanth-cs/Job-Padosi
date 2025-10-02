import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building, Calendar, Users, GraduationCap } from "lucide-react";

const Internship = () => {
  const internships = [
    {
      title: "Software Development Intern",
      company: "Tech Solutions Inc.",
      duration: "3-6 months",
      stipend: "₹15,000/month",
      location: "Remote",
      skills: ["React", "Node.js", "MongoDB"]
    },
    {
      title: "Marketing Intern",
      company: "Digital Marketing Pro",
      duration: "2-4 months",
      stipend: "₹10,000/month",
      location: "Hybrid",
      skills: ["SEO", "Social Media", "Content Writing"]
    },
    {
      title: "Data Analyst Intern",
      company: "Data Insights Ltd.",
      duration: "4-6 months",
      stipend: "₹18,000/month",
      location: "Bangalore",
      skills: ["Python", "SQL", "Data Visualization"]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Internship Opportunities</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Kickstart your career with hands-on experience through our curated internship programs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {internships.map((internship, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="text-xl">{internship.title}</CardTitle>
                <CardDescription className="flex items-center gap-1">
                  <Building className="w-4 h-4" />
                  {internship.company}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-500" />
                    <span className="text-sm">{internship.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-green-500" />
                    <span className="text-sm">{internship.stipend}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-purple-500" />
                    <span className="text-sm">{internship.location}</span>
                  </div>
                </div>
                
                <div className="mb-4">
                  <h4 className="font-semibold mb-2">Required Skills:</h4>
                  <div className="flex flex-wrap gap-1">
                    {internship.skills.map((skill, idx) => (
                      <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                
                <Button className="w-full">Apply Now</Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-3xl text-center">Benefits of Our Internship Program</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-3">For Students</h3>
                <ul className="space-y-2 text-gray-700">
                  <li>✓ Real-world experience</li>
                  <li>✓ Industry exposure</li>
                  <li>✓ Certificate of completion</li>
                  <li>✓ Potential job offers</li>
                </ul>
              </div>
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-3">For Companies</h3>
                <ul className="space-y-2 text-gray-700">
                  <li>✓ Access to talented students</li>
                  <li>✓ Cost-effective hiring</li>
                  <li>✓ Fresh perspectives</li>
                  <li>✓ Potential future employees</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Internship;