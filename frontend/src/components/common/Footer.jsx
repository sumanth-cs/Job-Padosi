import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const footerLinks = [
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About Us' },
      { to: '/contact', label: 'Contact' },
      // { to: '/careers', label: 'Careers' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { to: '/resources', label: 'Career Resources' },
      // { to: '/blog', label: 'Blog' },
      { to: '/faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms & Conditions' },
      { to: '/disclaimer', label: 'Disclaimer' },
      // { to: '/cookies', label: 'Cookie Policy' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t bg-gray-900 text-white">
      <div className="container py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            viewport={{ once: true }}
            className="sm:col-span-2"
          >
            <Link to="/" className="flex items-center gap-2 font-bold text-xl mb-4">
              <span className="text-primary">JOB</span>
              <span className="text-white">PADOSI</span>
            </Link>
            <p className="text-gray-300 text-sm max-w-md">
              Connecting job seekers and employers with ease. Find your dream job or the perfect candidate with our platform.
            </p>
          </motion.div>
          {footerLinks.map((section, index) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <h3 className="text-sm font-semibold mb-4 text-white">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-gray-300 hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mt-12 pt-8 border-t border-gray-700 text-center text-sm text-gray-400"
        >
          &copy; {new Date().getFullYear()} Job Padosi. All rights reserved.
        </motion.div>
      </div>
    </footer>
  );
}