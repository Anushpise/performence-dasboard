import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexopps_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle unauthenticated state
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token if invalid
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('nexopps_token');
        localStorage.removeItem('nexopps_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
