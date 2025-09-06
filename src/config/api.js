import axios from 'axios';

// API Base URL - Default to local development server
// In production, set REACT_APP_API_URL in your .env file
const API_BASE_URL = (typeof window !== 'undefined' && window.env && window.env.REACT_APP_API_URL)
  || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // Avoid duplicate 'Bearer ' prefix if the token already includes it
      const bearerToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      config.headers.Authorization = bearerToken;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Do not auto-reload; let the calling code handle it gracefully
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const apiEndpoints = {
  // Auth endpoints
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    me: '/auth/me',
  },
  
  // Service endpoints
  services: {
    check: '/services/check',
    history: '/services/history',
  },
  
  // Logs endpoints
  logs: {
    get: '/logs',
    exportExcel: '/logs/export/excel',
    exportCSV: '/logs/export/csv',
  },
  
  // Direct service endpoints
  pincode: (pin) => `/pincode/${pin}`,
  ifsc: (ifsc) => `/ifsc/${ifsc}`,
  gstin: (gstin) => `/gstin/${gstin}`,
  airQuality: '/air-quality',
  holidays: (year, country) => `/holidays/${year}${country ? `/${country}` : ''}`,
  
  // Health check
  health: '/health',
};

export default api;
