import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import banner from '@/assets/Banner2.jpg';

function FAQ() {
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
            <CardTitle className="text-3xl sm:text-4xl text-gray-900 dark:text-white">Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <img
              src={banner}
              alt="Job Padosi FAQ Banner"
              className="w-full h-48 sm:h-64 lg:h-80 object-cover rounded-xl shadow-md mb-6"
            />
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Find answers to common questions about using Job Padosi for job seekers and employers.
            </p>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-gray-900 dark:text-white">How does Job Padosi work?</AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-300">
                  Job Padosi is a platform that connects job seekers with employers. Job seekers can search for jobs, apply with their profiles or resumes, and access resources like resume builders and career tips. Employers can post job listings, review applications, and manage their hiring process. Our platform aims to simplify job search and recruitment by providing tools for both parties.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger className="text-gray-900 dark:text-white">Is Job Padosi free to use?</AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-300">
                  Job seekers can use Job Padosi for free to search and apply for jobs. Employers may access free features, but certain premium features, such as advanced analytics or promoted job listings, may require a subscription. For pricing details, please visit <a href="https://x.ai/grok" className="text-primary hover:underline">our subscription page</a>.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger className="text-gray-900 dark:text-white">How can I ensure my job posting is legitimate?</AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-300">
                  Employers must post genuine job opportunities, as outlined in our <a href="/terms" className="text-primary hover:underline">Terms & Conditions</a>. Posting fake or misleading jobs is prohibited and may lead to account termination. Job seekers are advised to verify employer details independently before applying.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4">
                <AccordionTrigger className="text-gray-900 dark:text-white">What should I do if I encounter fraudulent activity?</AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-300">
                  If you suspect fraudulent activity, such as fake job postings or suspicious employer behavior, please report it immediately to <a href="mailto:support@jobpadosi.com" className="text-primary hover:underline">support@jobpadosi.com</a>. We take such reports seriously and will investigate to ensure a safe platform, as stated in our Terms.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-5">
                <AccordionTrigger className="text-gray-900 dark:text-white">Does Job Padosi guarantee job placement?</AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-300">
                  No, Job Padosi does not guarantee job placement, as mentioned in our <a href="/disclaimer" className="text-primary hover:underline">Disclaimer</a>. We provide a platform to connect job seekers and employers, but hiring decisions are made solely by employers, and job seekers should verify job authenticity before proceeding.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-6">
                <AccordionTrigger className="text-gray-900 dark:text-white">How is my personal information protected?</AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-300">
                  Your personal information is handled according to our <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>. We use secure methods to collect, store, and protect your data, ensuring it is only used for the intended job search or recruitment purposes.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-7">
                <AccordionTrigger className="text-gray-900 dark:text-white">Can I trust the job postings on Job Padosi?</AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-300">
                  While we strive to maintain a trustworthy platform, job postings are created by third-party employers, and we do not endorse or verify each one, as noted in our <a href="/disclaimer" className="text-primary hover:underline">Disclaimer</a>. We recommend job seekers independently verify employer and job details before applying.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-8">
                <AccordionTrigger className="text-gray-900 dark:text-white">How can I contact Job Padosi for support?</AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-300">
                  You can reach our support team via email at <a href="mailto:support@jobpadosi.com" className="text-primary hover:underline">support@jobpadosi.com</a>, by phone at +91 123 456 7890, or through our <a href="/contact" className="text-primary hover:underline">Contact</a> page.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            <p className="text-gray-600 dark:text-gray-300 mt-6">
              For additional questions, please contact us at <a href="mailto:support@jobpadosi.com" className="text-primary hover:underline">support@jobpadosi.com</a>.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default FAQ;