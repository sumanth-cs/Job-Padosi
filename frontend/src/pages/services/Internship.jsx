import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building, Calendar, Users, GraduationCap, Briefcase, MapPin } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import { getServices, defaultServices } from '@/api/resources';
import { redirectToWhatsApp, redirectToWhatsAppForInternship } from "@/utils/whatsapp";
import { useState, useEffect } from 'react';
import { searchJobs } from '@/api/jobs';

const Internship = () => {
  const { data: servicesData, isLoading: servicesLoading, error: servicesError } = useQuery({
    queryKey: ['services'],
    queryFn: getServices,
    staleTime: 5 * 60 * 1000,
  });

  const [adminInternships, setAdminInternships] = useState([]);
  const [companyInternships, setCompanyInternships] = useState([]);
  const [loadingInternships, setLoadingInternships] = useState(true);

  // Fetch company internships from jobs API with jobType filter
  const { data: companyJobsData, isLoading: companyJobsLoading, error: companyJobsError } = useQuery({
    queryKey: ['companyInternships'],
    queryFn: () => searchJobs({ jobType: 'internship', limit: 20 }),
    staleTime: 5 * 60 * 1000,
  });

  // Process and separate the internships
  useEffect(() => {
    const processInternships = async () => {
      try {
        setLoadingInternships(true);
        
        // Get admin internships from services
        const adminInternshipsData = servicesData?.services?.internship || defaultServices.internship;
        
        // Get company internships from jobs API - they are already filtered by jobType: 'internship'
        const companyInternshipsData = companyJobsData?.jobs || [];
        
        // console.log('Company internships data:', companyInternshipsData); // Debug log

        // Transform company jobs to match internship format
        const transformedCompanyInternships = companyInternshipsData.map(job => ({
          _id: job._id,
          title: job.title,
          content: job.companyId?.companyName || 'Company',
          metadata: {
            duration: job.duration || 'Flexible duration',
            stipend: job.salary ? `₹${job.salary.toLocaleString()}/month` : 'Competitive stipend',
            location: job.location || 'Multiple locations',
            skills: job.skills || ['Various skills'],
            workMode: job.workMode || [],
            experienceLevel: job.experienceLevel || 'Entry Level',
            benefits: [
              'Real-world experience',
              'Industry exposure',
              'Certificate of completion',
              'Potential job offers'
            ]
          },
          isCompanyInternship: true,
          jobData: job // Keep original job data for direct application
        }));

        setAdminInternships(adminInternshipsData);
        setCompanyInternships(transformedCompanyInternships);
        
      } catch (error) {
        // console.error('Error processing internships:', error);
        // Fallback to services data if there's an error
        const fallbackInternships = servicesData?.services?.internship || defaultServices.internship;
        setAdminInternships([fallbackInternships[0]]);
        setCompanyInternships(fallbackInternships.slice(1).map(internship => ({
          ...internship,
          isCompanyInternship: true
        })));
      } finally {
        setLoadingInternships(false);
      }
    };

    if (!servicesLoading && !companyJobsLoading) {
      processInternships();
    }
  }, [servicesData, servicesLoading, companyJobsData, companyJobsLoading]);

  const handleApply = async (internship, isAdminInternship = false) => {
    if (isAdminInternship) {
      // Redirect to WhatsApp for admin internships
      await redirectToWhatsAppForInternship(internship.title);
    } else {
      // For company internships, implement direct application
      await handleDirectApplication(internship);
    }
  };

  const handleDirectApplication = async (internship) => {
    try {
      // Here you would implement your direct application logic
      // For example, redirect to job application page or show application form
      // console.log('Direct application for company internship:', internship);
      
      // If you have a job application page, you can redirect to it:
      if (internship.jobData?._id) {
        window.location.href = `/jobs/${internship.jobData._id}`;
      } else {
        // Fallback to WhatsApp if no job ID is available
        await redirectToWhatsApp(
          `Hello, I would like to apply for the ${internship.title} internship at ${internship.content}`
        );
      }
    } catch (error) {
      // console.error('Error in direct application:', error);
      // Fallback to WhatsApp if direct application fails
      await redirectToWhatsApp(
        `Hello, I would like to apply for the ${internship.title} internship at ${internship.content}`
      );
    }
  };

  const isLoading = servicesLoading || companyJobsLoading || loadingInternships;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Loading Internship Opportunities...</h1>
            <p className="text-gray-600">Fetching the latest internship opportunities...</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, index) => (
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
                    <div className="h-8 bg-gray-300 rounded mt-4"></div>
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Internship Opportunities</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Kickstart your career with hands-on experience through our curated internship programs.
          </p>
        </div>

        {/* Get Started Button */}
        <div className="text-center mb-8">
          <Button 
            onClick={() => redirectToWhatsApp('Hello, I would like to get started with internship opportunities')}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
          >
            Get Started with Internships
          </Button>
        </div>

        <Card className="max-w-4xl mx-auto gap-8 mb-12">
          <CardHeader>
            <CardTitle className="text-3xl text-center">Benefits of Our Internship Program</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-3">For Students</h3>
                <ul className="space-y-2 text-gray-700">
                  {(adminInternships[0]?.metadata?.benefits || [
                    'Real-world experience',
                    'Industry exposure', 
                    'Certificate of completion',
                    'Potential job offers'
                  ]).map((benefit, idx) => (
                    <li key={idx}>✓ {benefit}</li>
                  ))}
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

        {/* Section 1: Admin Updated Internships */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <Briefcase className="w-8 h-8 text-blue-500" />
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Our Internship Programs</h2>
              <p className="text-gray-600 mt-1">
                Curated internship opportunities managed by our team
              </p>
            </div>
          </div>
          
          {adminInternships.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {adminInternships.map((internship, index) => (
                <Card key={internship._id || index} className="hover:shadow-lg transition-shadow duration-300 border-2 border-blue-200">
                  <CardHeader className="bg-blue-50 rounded-t-lg pb-4">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-xl text-gray-900">{internship.title}</CardTitle>
                      <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-medium">
                        Admin Managed
                      </span>
                    </div>
                    <CardDescription className="flex items-center gap-1 text-gray-700">
                      <Building className="w-4 h-4" />
                      {internship.content}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-500" />
                        <span className="text-sm text-gray-700">{internship.metadata?.duration || 'Flexible duration'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-gray-700">{internship.metadata?.stipend || 'Competitive stipend'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-purple-500" />
                        <span className="text-sm text-gray-700">{internship.metadata?.location || 'Multiple locations'}</span>
                      </div>
                    </div>
                    
                    {internship.metadata?.skills && internship.metadata.skills.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-semibold mb-2 text-gray-900">Required Skills:</h4>
                        <div className="flex flex-wrap gap-1">
                          {internship.metadata.skills.map((skill, idx) => (
                            <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-medium"
                      onClick={() => handleApply(internship, true)}
                    >
                      Apply Now (WhatsApp)
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-white rounded-lg border border-gray-200">
              <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Internship Programs Available</h3>
              <p className="text-gray-600 mb-4">Check back later for new internship opportunities.</p>
              <Button 
                onClick={() => redirectToWhatsApp('Hello, I am interested in internship programs. When will new opportunities be available?')}
                className="bg-green-600 hover:bg-green-700"
              >
                Inquire About Internships
              </Button>
            </div>
          )}
        </section>

        {/* Section 2: Company Internships */}
        <section className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Building className="w-8 h-8 text-green-500" />
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Company Internship Opportunities</h2>
              <p className="text-gray-600 mt-1">
                Direct internship opportunities from partner companies
              </p>
            </div>
          </div>
          
          {companyInternships.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {companyInternships.map((internship, index) => (
                <Card key={internship._id || `company-${index}`} className="hover:shadow-lg transition-shadow duration-300 border border-gray-200">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-xl text-gray-900">{internship.title}</CardTitle>
                    <CardDescription className="flex items-center gap-1 text-gray-700">
                      <Building className="w-4 h-4" />
                      {internship.content}
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded ml-2">
                        Company
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-500" />
                        <span className="text-sm text-gray-700">{internship.metadata?.duration || 'Flexible duration'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-gray-700">{internship.metadata?.stipend || 'Competitive stipend'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-purple-500" />
                        <span className="text-sm text-gray-700">{internship.metadata?.location || 'Multiple locations'}</span>
                      </div>
                    </div>
                    
                    {internship.metadata?.skills && internship.metadata.skills.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-semibold mb-2 text-gray-900">Required Skills:</h4>
                        <div className="flex flex-wrap gap-1">
                          {internship.metadata.skills.map((skill, idx) => (
                            <span key={idx} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium"
                      onClick={() => handleApply(internship, false)}
                    >
                      Apply Directly
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-white rounded-lg border border-gray-200">
              <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Company Internships Available</h3>
              <p className="text-gray-600 mb-4">We're working on bringing more company internship opportunities.</p>
              <Button 
                onClick={() => redirectToWhatsApp('Hello, I am looking for company internship opportunities. Are there any upcoming openings?')}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Contact About Opportunities
              </Button>
            </div>
          )}
        </section>

        {/* Stats Section */}
        {/* <section className="mt-16 bg-white rounded-xl border border-gray-200 p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">{adminInternships.length + companyInternships.length}</div>
              <div className="text-gray-600">Total Internship Opportunities</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">{companyInternships.length}</div>
              <div className="text-gray-600">Company Partners</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600 mb-2">100+</div>
              <div className="text-gray-600">Students Placed</div>
            </div>
          </div>
        </section> */}
      </div>
    </div>
  );
};

export default Internship;