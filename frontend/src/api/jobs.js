import { apiRequest } from '../utils/apiHelpers';

export const searchJobs = async ({
  keywords,
  location,
  jobType,
  department,
  workMode,
  experience,
  salary,
  companyType,
  roleCategory,
  stipend,
  duration,
  education,
  postedBy,
  industry,
  topCompanies,
  page = 1,
  limit = 10,
}) => {
  const queryParams = new URLSearchParams();
  if (keywords) queryParams.set('keywords', keywords);
  if (location) queryParams.set('location', location);
  if (jobType) queryParams.set('jobType', jobType);
  if (department) queryParams.set('department', department.join(','));
  if (workMode) queryParams.set('workMode', workMode.join(','));
  if (experience) queryParams.set('experienceLevels', experience.join(','));
  if (salary) queryParams.set('salary', salary.join(','));
  if (companyType) queryParams.set('companyType', companyType.join(','));
  if (roleCategory) queryParams.set('roleCategory', roleCategory.join(','));
  if (stipend) queryParams.set('stipend', stipend.join(','));
  if (duration) queryParams.set('duration', duration.join(','));
  if (education) queryParams.set('education', education.join(','));
  if (postedBy) queryParams.set('postedBy', postedBy.join(','));
  if (industry) queryParams.set('industry', industry.join(','));
  if (topCompanies) queryParams.set('topCompanies', topCompanies.join(','));
  queryParams.set('page', page);
  queryParams.set('limit', limit);
  return apiRequest({
    method: 'GET',
    url: `jobs?${queryParams.toString()}`,
  });
};

export const getJobById = async (id) => {
  return apiRequest({
    method: 'GET',
    url: `jobs/${id}`,
  });
};

export const createJob = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'jobs',
    data,
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const updateJob = async (id, data, token) => {
  return apiRequest({
    method: 'PUT',
    url: `jobs/${id}`,
    data,
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const deleteJob = async (id, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `jobs/${id}`,
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const applyForJob = async (jobId, applicationData, token) => {
  return apiRequest({
    method: 'POST',
    url: `applications`,
    data: applicationData,
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const getFeaturedJobs = async () => {
  return apiRequest({
    method: 'GET',
    url: 'jobs/featured',
  });
};

export const getEmployerJobs = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'jobs/employer/jobs',
    headers: { Authorization: `Bearer ${token}` },
  });
};