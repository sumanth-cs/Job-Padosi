import { apiRequest } from '../utils/apiHelpers';

export const searchJobs = async ({
  keywords,
  location,
  jobType,
  jobTypes,
  experienceLevels,
  page = 1,
  limit = 10,
  workMode,
  department,
  companyType,
  roleCategory,
  stipend,
  duration,
  education,
  postedBy,
  industry,
  topCompanies,
}) => {
  const queryParams = new URLSearchParams();
  if (keywords) queryParams.set('keywords', keywords);
  if (location) queryParams.set('location', location);
  if (jobType) queryParams.set('jobType', jobType);
  if (jobTypes) queryParams.set('jobTypes', jobTypes.join(','));
  if (experienceLevels) queryParams.set('experienceLevels', experienceLevels.join(','));
  if (workMode) queryParams.set('workMode', workMode.join(','));
  if (department) queryParams.set('department', department.join(','));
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

export const getSimilarJobs = async (jobId, token) => {
  return apiRequest({
    method: 'GET',
    url: `jobs/similar/${jobId}`,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
};

export const saveJob = async (jobId, token) => {
  return apiRequest({
    method: 'POST',
    url: `jobs/save/${jobId}`,
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const submitReport = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'reports',
    data,
    headers: { Authorization: `Bearer ${token}` },
  });
}