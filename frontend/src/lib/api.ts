import axios, { AxiosError } from 'axios';

const rawApiUrl = (import.meta.env?.VITE_API_BASE_URL || '/api/v1').trim();
const API_BASE_URL =
  rawApiUrl.startsWith('http://') || rawApiUrl.startsWith('https://') || rawApiUrl.startsWith('/')
    ? rawApiUrl.replace(/\/$/, '')
    : `https://${rawApiUrl.replace(/\/$/, '')}/api/v1`;

export const TOKEN_STORAGE_KEY = 'edc_fudma_access_token';
export const USER_STORAGE_KEY = 'edc_fudma_user';

export const getStoredToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setStoredAuth = (token?: string | null, user?: any) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore storage quota errors
  }
};

export const clearStoredAuth = () => {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Always attach Bearer token from localStorage for consistent authentication
apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for consistent error extraction
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; errors?: any }>) => {
    let message = error.response?.data?.message;
    if (!message) {
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        message = 'Cannot connect to EDC backend server. Please verify that the backend engine is running on port 5000.';
      } else {
        message = error.message || 'An unexpected error occurred while communicating with the EDC server.';
      }
    }
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
