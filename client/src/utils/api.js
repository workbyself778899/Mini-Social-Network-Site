import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:7500/api',
  headers: { 'Content-Type': 'application/json' },
});

// attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

export const setToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
};
