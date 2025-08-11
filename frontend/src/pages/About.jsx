import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import banner from '@/assets/Banner2.jpg';

function About() {
  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto space-y-8"
      >
        <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-3xl sm:text-4xl text-gray-900 dark:text-white">About Job Padosi</CardTitle>
          </CardHeader>
          <CardContent>
            <img
              src={banner}
              alt="Job Padosi About Banner"
              className="w-full h-48 sm:h-64 lg:h-80 object-cover rounded-xl shadow-md mb-6"
            />
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Welcome to <span className="text-primary font-bold">Job Padosi</span>, your trusted platform for connecting job seekers and employers across India. Our mission is to simplify the job search process by providing a seamless, user-friendly experience tailored to your needs.
            </p>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              At Job Padosi, we empower job seekers with tools like nearby job alerts, skill-based job matching, resume support, and interview preparation tips. For employers, we offer easy job posting, access to a city-wise candidate pool, verified profiles, and hiring solutions for all levels across various industries, including IT, Retail, BPO, Logistics, Hospitality, and more.
            </p>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Founded with a vision to bridge the gap between talent and opportunity, we are committed to supporting both job seekers and businesses in finding the perfect match. Whether you're looking for your dream job or the ideal candidate, Job Padosi is here to help you succeed.
            </p>
            <Link to="/jobs" className="inline-block mt-4">
              <button className="bg-primary hover:bg-primary/90 text-white font-semibold py-2 px-4 rounded-lg">
                Explore Jobs
              </button>
            </Link>
          </CardContent>
        </Card>
        <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-2xl sm:text-3xl text-gray-900 dark:text-white">Our Values</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-2">
              <li><strong>Inclusivity</strong>: We cater to diverse industries and roles, from entry-level internships to senior positions.</li>
              <li><strong>Transparency</strong>: Verified profiles and clear job postings ensure trust and reliability.</li>
              <li><strong>Accessibility</strong>: Our platform is designed to be easy to use for everyone, everywhere.</li>
              <li><strong>Empowerment</strong>: Providing tools and resources to help job seekers and employers succeed.</li>
            </ul>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default About;
