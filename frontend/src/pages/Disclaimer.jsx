import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, MapPin } from 'lucide-react';
import banner from '@/assets/Banner2.jpg';

function Disclaimer() {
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
            <CardTitle className="text-3xl sm:text-4xl text-gray-900 dark:text-white">Disclaimer</CardTitle>
          </CardHeader>
          <CardContent>
            <img
              src={banner}
              alt="Job Padosi Disclaimer Banner"
              className="w-full h-48 sm:h-64 lg:h-80 object-cover rounded-xl shadow-md mb-6"
            />
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Effective Date: September 5, 2025
            </p>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              The information provided on Job Padosi (“Website,” “we,” “our,” or “us”) is for general job search and recruitment purposes only. By using our Website, you acknowledge and agree to the terms of this Disclaimer.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">1. No Employment Guarantee</h2>
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li>Job Padosi acts only as a platform to connect Employers and Job Seekers.</li>
              <li>We do not guarantee employment, job offers, salary, or successful hiring.</li>
              <li>The final decision to hire or accept employment rests solely with Employers and Job Seekers.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">2. Accuracy of Information</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              While we strive to keep the information on our Website accurate and up to date, we make no representations or warranties regarding the completeness, reliability, or accuracy of job postings, employer details, or candidate profiles. Users are advised to independently verify job opportunities, companies, and candidate information before making decisions.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">3. Third-Party Content</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Job postings, company information, and resumes are created and uploaded by third parties (Employers or Job Seekers). Job Padosi does not control, endorse, or take responsibility for the content posted by users.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">4. Limitation of Liability</h2>
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li>Job Padosi shall not be held responsible for any loss, damage, fraud, or dispute arising out of:</li>
              <ul className="list-circle pl-5 space-y-2">
                <li>Fake job postings or resumes</li>
                <li>Misrepresentation by Employers or Job Seekers</li>
                <li>Salary disputes, work conditions, or employment agreements</li>
              </ul>
              <li>Users agree to use the Website at their own risk.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">5. External Links</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Our Website may contain links to third-party websites. These are provided for convenience only. We do not endorse or take responsibility for the content, policies, or practices of external sites.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">6. No Professional Advice</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Any information provided on Job Padosi should not be considered professional, financial, or legal advice. Users should seek independent professional advice before making employment or business decisions.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">7. Changes to Disclaimer</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              We may update this Disclaimer from time to time. Any changes will be effective once posted on the Website.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">8. Contact Us</h2>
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

export default Disclaimer;