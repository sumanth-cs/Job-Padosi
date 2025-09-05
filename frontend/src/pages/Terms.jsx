import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import banner from '@/assets/Banner2.jpg';

function Terms() {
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
            <CardTitle className="text-3xl sm:text-4xl text-gray-900 dark:text-white">Terms & Conditions</CardTitle>
          </CardHeader>
          <CardContent>
            <img
              src={banner}
              alt="Job Padosi Terms Banner"
              className="w-full h-48 sm:h-64 lg:h-80 object-cover rounded-xl shadow-md mb-6"
            />
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Effective Date: September 5, 2025
            </p>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Please read these Terms & Conditions (“Terms”) carefully before using the Job Padosi website (“Website”). By accessing or using our services, you agree to be bound by these Terms. If you do not agree, you may not use the Website.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">1. Definitions</h2>
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li><strong>“Website”</strong> refers to Job Padosi (www.jobpadosi.com or any official domain).</li>
              <li><strong>“User”</strong> refers to any individual accessing or using the Website.</li>
              <li><strong>“Employer”</strong> refers to companies or individuals posting jobs.</li>
              <li><strong>“Job Seeker”</strong> refers to individuals using the Website to search or apply for jobs.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">2. Use of Services</h2>
            <ul className="list-decimal pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li>The Website provides a platform to connect Employers and Job Seekers.</li>
              <li>Users must provide accurate, complete, and up-to-date information.</li>
              <li>Any fraudulent, misleading, or fake information is strictly prohibited.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">3. User Responsibilities</h2>
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li>Keep login credentials secure and confidential.</li>
              <li>Do not post unlawful, abusive, offensive, or discriminatory content.</li>
              <li>Do not use the Website for spamming, fraud, or unauthorized access.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">4. Employers</h2>
            <ul className="list-decimal pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li>Employers must post only genuine and valid job opportunities.</li>
              <li>Posting fake jobs, duplicate listings, or fraudulent offers will result in account termination.</li>
              <li>Job Padosi does not guarantee hiring, candidate selection, or job fulfillment.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">5. Job Seekers</h2>
            <ul className="list-decimal pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li>Job Seekers must provide accurate and truthful details in their profiles and resumes.</li>
              <li>Job Padosi is only a connecting platform and is not responsible for the behavior, promises, or actions of Employers.</li>
              <li>Users should verify the authenticity of Employers before entering into agreements.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">6. Privacy</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Your personal information will be collected, used, and protected as per our <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">7. Prohibited Activities</h2>
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li>Creating fake accounts or impersonating others.</li>
              <li>Copying or extracting Website data without permission.</li>
              <li>Uploading or distributing viruses, malware, or harmful content.</li>
              <li>Misusing the Website for illegal activities.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">8. Limitation of Liability</h2>
            <ul className="list-decimal pl-5 text-gray-600 dark:text-gray-300 space-y-2 mb-6">
              <li>Job Padosi acts only as a platform and is not responsible for any employment contract, salary, or disputes between Employers and Job Seekers.</li>
              <li>We do not guarantee job placement or candidate availability.</li>
              <li>Users agree to use the Website at their own risk.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">9. Termination</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              We reserve the right to suspend or terminate accounts that violate these Terms without prior notice.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">10. Changes to Terms</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Job Padosi reserves the right to update or modify these Terms at any time. Users will be notified of significant changes.
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">11. Governing Law</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              These Terms shall be governed and construed in accordance with the laws of India.
            </p>

            <p className="text-gray-600 dark:text-gray-300">
              For any questions, please contact us at <a href="mailto:support@jobpadosi.com" className="text-primary hover:underline">support@jobpadosi.com</a>.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Terms;