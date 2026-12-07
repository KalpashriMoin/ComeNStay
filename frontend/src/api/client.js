import axios from 'axios';

// All requests go to /api (proxied to the backend in dev).
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Attach the JWT from localStorage to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cns_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Helper to turn an axios error into a readable message.
export const errMsg = (e) => e.response?.data?.message || e.message || 'Something went wrong';

export default api;
