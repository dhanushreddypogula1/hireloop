import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('hl_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('hl_token');
      localStorage.removeItem('hl_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register:       (data)         => API.post('/auth/register', data),
  login:          (data)         => API.post('/auth/login', data),
  getMe:          ()             => API.get('/auth/me'),
  changePassword: (data)         => API.put('/auth/change-password', data),
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const userAPI = {
  updateProfile:  (data)         => API.put('/users/profile', data),
  updateEducation:(data)         => API.put('/users/education', data),
  updateExperience:(data)        => API.put('/users/experience', data),
  uploadResume:   (formData)     => API.post('/users/resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadAvatar:   (formData)     => API.post('/users/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getProfile:     (id)           => API.get(`/users/${id}`),
};

// ─── Jobs ────────────────────────────────────────────────────────────────────
export const jobAPI = {
  search:         (params)       => API.get('/jobs/search', { params }),
  getFeatured:    ()             => API.get('/jobs'),
  getOne:         (id)           => API.get(`/jobs/${id}`),
  getMyJobs:      ()             => API.get('/jobs/employer/my-jobs'),
  create:         (data)         => API.post('/jobs', data),
  update:         (id, data)     => API.put(`/jobs/${id}`, data),
  delete:         (id)           => API.delete(`/jobs/${id}`),
};

// ─── Applications ────────────────────────────────────────────────────────────
export const applicationAPI = {
  apply:          (data)         => API.post('/applications', data),
  getMyApps:      ()             => API.get('/applications/my'),
  getEmployerApps:(params)       => API.get('/applications/employer', { params }),
  getOne:         (id)           => API.get(`/applications/${id}`),
  updateStatus:   (id, data)     => API.put(`/applications/${id}/status`, data),
  withdraw:       (id)           => API.put(`/applications/${id}/withdraw`),
  addNote:        (id, data)     => API.put(`/applications/${id}/notes`, data),
};

// ─── AI ──────────────────────────────────────────────────────────────────────
export const aiAPI = {
  matchJobs:      ()             => API.post('/ai/match-jobs'),
  coverLetter:    (data)         => API.post('/ai/cover-letter', data),
  scoreResume:    (data)         => API.post('/ai/score-resume', data),
  chat:           (data)         => API.post('/ai/chatbot', data),
};

// ─── Notifications ───────────────────────────────────────────────────────────
export const notifAPI = {
  getAll:         ()             => API.get('/notifications'),
  readAll:        ()             => API.put('/notifications/read-all'),
  readOne:        (id)           => API.put(`/notifications/${id}/read`),
};

export default API;
