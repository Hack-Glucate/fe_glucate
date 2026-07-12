import axios from 'axios';
import { getToken, removeToken } from './storage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080/api/v1';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor: attach token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('[API Interceptor] Failed to get token', error);
    }
    
    console.log(`[API] ▶ ${config.method.toUpperCase()} ${config.baseURL}${config.url}`);
    if (config.data) {
      console.log('[API] Body:', config.data);
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: format response and handle errors
api.interceptors.response.use(
  (response) => {
    console.log(`[API] ◀ ${response.config.method.toUpperCase()} ${response.config.baseURL}${response.config.url} → ${response.status}`);
    return response.data;
  },
  async (error) => {
    if (error.response) {
      console.log(`[API Error] ◀ ${error.config.method.toUpperCase()} ${error.config.baseURL}${error.config.url} → ${error.response.status}`);
      console.log('[API Error] Data:', error.response.data);
      
      // Auto-logout on 401 Unauthorized (optional, adjust as needed)
      if (error.response.status === 401) {
        // await removeToken(); // Add this if you want to force logout on invalid token
      }
      
      const message = error.response.data?.message ?? `Request failed with status ${error.response.status}`;
      return Promise.reject(new Error(message));
    } else if (error.request) {
      console.log('[API Error] No response received:', error.request);
      return Promise.reject(new Error('Network error or server is unreachable.'));
    } else {
      console.log('[API Error] Request setup failed:', error.message);
      return Promise.reject(new Error(error.message));
    }
  }
);

export default api;
