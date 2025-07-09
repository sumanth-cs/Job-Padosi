import { Link } from 'react-router-dom';

// Common footer component
function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-8 px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-lg font-semibold mb-4">Job Padosi</h3>
          <p className="text-sm">Connecting job seekers and employers with ease.</p>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
          <ul className="space-y-2">
            <li><Link to="/" className="hover:underline">Home</Link></li>
            <li><Link to="/jobs" className="hover:underline">Jobs</Link></li>
            <li><Link to="/resources" className="hover:underline">Resources</Link></li>
            <li><Link to="/reviews" className="hover:underline">Reviews</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Contact</h3>
          <p className="text-sm">Email: support@jobpadosi.com</p>
          <p className="text-sm">Phone: +1-800-JOB-PADOSI</p>
        </div>
      </div>
      <div className="text-center text-sm mt-8">
        &copy; {new Date().getFullYear()} Job Padosi. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;