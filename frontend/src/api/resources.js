import { apiRequest } from '../utils/apiHelpers';

// Get resources (optionally filtered by category)
export const getResources = async (category = '') => {
  return apiRequest({
    method: 'GET',
    url: category ? `resources?category=${category}` : 'resources',
  });
};

// Get services data
export const getServices = async () => {
  return apiRequest({
    method: 'GET',
    url: 'resources/services',
  });
};

// Create a resource (admin only)
export const createResource = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'resources',
    data,
    token,
  });
};

// Update a resource (admin only)
export const updateResource = async (id, data, token) => {
  return apiRequest({
    method: 'PUT',
    url: `resources/${id}`,
    data,
    token,
  });
};

// Delete a resource (admin only)
export const deleteResource = async (id, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `resources/${id}`,
    token,
  });
};

// Default services data
export const defaultServices = {
  training: [
    {
      _id: 'default-training-1',
      title: 'Web Development',
      content: 'Full-stack web development with modern technologies',
      metadata: {
        duration: '12 weeks',
        students: '500+',
        level: 'Beginner to Advanced',
        features: ['Industry Expert Trainers', 'Hands-on Projects', 'Career Guidance', 'Certificate of Completion']
      }
    },
    {
      _id: 'default-training-2',
      title: 'Data Science',
      content: 'Machine learning and data analysis techniques',
      metadata: {
        duration: '16 weeks',
        students: '300+',
        level: 'Intermediate',
        features: ['Industry Expert Trainers', 'Hands-on Projects', 'Career Guidance', 'Certificate of Completion']
      }
    },
    {
      _id: 'default-training-3',
      title: 'Digital Marketing',
      content: 'Complete digital marketing strategy and execution',
      metadata: {
        duration: '8 weeks',
        students: '400+',
        level: 'Beginner',
        features: ['Industry Expert Trainers', 'Hands-on Projects', 'Career Guidance', 'Certificate of Completion']
      }
    }
  ],
  internship: [
    {
      _id: 'default-internship-1',
      title: 'Software Development Intern',
      content: 'Tech Solutions Inc.',
      metadata: {
        duration: '3-6 months',
        stipend: '₹15,000/month',
        location: 'Remote',
        skills: ['React', 'Node.js', 'MongoDB'],
        benefits: ['Real-world experience', 'Industry exposure', 'Certificate of completion', 'Potential job offers']
      }
    },
    {
      _id: 'default-internship-2',
      title: 'Marketing Intern',
      content: 'Digital Marketing Pro',
      metadata: {
        duration: '2-4 months',
        stipend: '₹10,000/month',
        location: 'Hybrid',
        skills: ['SEO', 'Social Media', 'Content Writing'],
        benefits: ['Real-world experience', 'Industry exposure', 'Certificate of completion', 'Potential job offers']
      }
    },
    {
      _id: 'default-internship-3',
      title: 'Data Analyst Intern',
      content: 'Data Insights Ltd.',
      metadata: {
        duration: '4-6 months',
        stipend: '₹18,000/month',
        location: 'Bangalore',
        skills: ['Python', 'SQL', 'Data Visualization'],
        benefits: ['Real-world experience', 'Industry exposure', 'Certificate of completion', 'Potential job offers']
      }
    }
  ],
  'interview-preparation': [
    {
      _id: 'default-interview-1',
      title: 'Mock Interviews',
      content: 'Practice with industry experts and get detailed feedback',
      metadata: {
        features: ['Technical Interviews', 'HR Interviews', 'Real-time Feedback'],
        icon: 'Users'
      }
    },
    {
      _id: 'default-interview-2',
      title: 'Video Courses',
      content: 'Comprehensive video courses on interview techniques',
      metadata: {
        features: ['Technical Questions', 'Behavioral Questions', 'Company-specific Prep'],
        icon: 'Video'
      }
    },
    {
      _id: 'default-interview-3',
      title: 'Study Materials',
      content: 'Curated study materials and question banks',
      metadata: {
        features: ['PDF Guides', 'Practice Questions', 'Solution Explanations'],
        icon: 'BookOpen'
      }
    }
  ]
};