import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, MapPin } from 'lucide-react';
import banner from '@/assets/Banner2.jpg';
import { Link } from 'react-router-dom';

function Privacy() {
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
            <CardTitle className="text-3xl sm:text-4xl text-gray-900 dark:text-white">Privacy Policy</CardTitle>
          </CardHeader>
          <CardContent>
            <img
              src={banner}
              alt="Job Padosi Privacy Policy Banner"
              className="w-full h-48 sm:h-64 lg:h-80 object-cover rounded-xl shadow-md mb-6"
            />
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Effective Date: September 5, 2025
            </p>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              At Job Padosi (“Website,” “we,” “our,” or “us”), we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your personal information when you use our Website or services. By accessing or using our Website, you agree to this Privacy Policy. If you do not agree, please do not use the Website.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">1. Information We Collect</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              We collect information to provide and improve our services. The types of information we may collect include:
            </p>
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li><strong>Personal Information</strong>: Name, email address, phone number, resume details, job preferences, and other information you provide when creating an account, applying for jobs, or posting job listings.</li>
              <li><strong>Employer Information</strong>: Company details, job postings, and contact information provided by employers.</li>
              <li><strong>Usage Data</strong>: Information about how you interact with the Website, such as IP address, browser type, pages visited, and time spent on the Website.</li>
              <li><strong>Cookies and Tracking Technologies</strong>: We use cookies and similar technologies to enhance user experience and analyze Website performance. See our <Link to="/cookies" className="text-primary hover:underline">Cookie Policy</Link> for details.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">2. How We Use Your Information</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              We use the collected information for the following purposes:
            </p>
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li>To provide and maintain our services, including job matching, application processing, and employer-candidate communication.</li>
              <li>To personalize your experience, such as recommending relevant jobs or candidates.</li>
              <li>To communicate with you, including responding to inquiries, sending job alerts, and providing updates about your account or applications.</li>
              <li>To improve our Website, analyze usage trends, and enhance functionality.</li>
              <li>To comply with legal obligations and enforce our <Link to="/terms" className="text-primary hover:underline">Terms & Conditions</Link>.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">3. How We Share Your Information</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              We may share your information in the following circumstances:
            </p>
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li><strong>With Employers or Job Seekers</strong>: Job seekers’ profiles and resumes may be shared with employers when applying for jobs. Employer details may be shared with job seekers for application purposes.</li>
              <li><strong>Service Providers</strong>: We may share information with third-party service providers who assist with Website operations, such as hosting, analytics, or payment processing.</li>
              <li><strong>Legal Compliance</strong>: We may disclose information to comply with legal obligations, respond to government requests, or protect our rights and users’ safety.</li>
              <li><strong>Business Transfers</strong>: In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of the transaction.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">4. Data Security</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              We implement reasonable security measures to protect your personal information from unauthorized access, use, or disclosure. However, no method of transmission over the internet is completely secure, and we cannot guarantee absolute security. Users are responsible for maintaining the confidentiality of their login credentials.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">5. Your Rights</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Depending on applicable laws, you may have the following rights regarding your personal information:
            </p>
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li><strong>Access</strong>: Request access to the personal information we hold about you.</li>
              <li><strong>Correction</strong>: Request correction of inaccurate or incomplete information.</li>
              <li><strong>Deletion</strong>: Request deletion of your personal information, subject to legal obligations.</li>
              <li><strong>Opt-Out</strong>: Opt out of marketing communications or certain data-sharing practices.</li>
            </ul>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              To exercise these rights, contact us at <a href="mailto:support@jobpadosi.com" className="text-primary hover:underline">support@jobpadosi.com</a>.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">6. Third-Party Links</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Our Website may contain links to third-party websites. We are not responsible for the privacy practices or content of these sites. Please review the privacy policies of any third-party websites you visit.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">7. Cookies</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              We use cookies to enhance your experience, analyze Website usage, and provide personalized content. For more details, please review our <Link to="/cookies" className="text-primary hover:underline">Cookie Policy</Link>.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">8. Children’s Privacy</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Our Website is not intended for individuals under the age of 18. We do not knowingly collect personal information from children. If we become aware that a child has provided personal information, we will take steps to delete it.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">9. Changes to This Privacy Policy</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. Updates will be posted on this page, and the effective date will be revised accordingly. We encourage you to review this policy periodically.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">10. Contact Us</h2>
            <div className="space-y-4 text-gray-600 dark:text-gray-300">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary" />
                <p><a href="mailto:support@jobpadosi.com" className="text-primary hover:underline">support@jobpadosi.com</a></p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary" />
                <p>+91 123 456 7890</p>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-primary" />
                <p>123, Bengaluru, Karnataka, India</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Privacy;