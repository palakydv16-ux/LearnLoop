import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ll_token') || sessionStorage.getItem('ll_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const url = error.config?.url || '';
      const isAuthCheck =
        url.includes('/auth/login') ||
        url.includes('/auth/register') ||
        url.includes('/auth/change-password');
      if (!isAuthCheck) {
        localStorage.removeItem('ll_token');
        sessionStorage.removeItem('ll_token');
        window.dispatchEvent(new Event('ll:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export function resolveAssetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path;
  if (import.meta.env.VITE_API_URL) {
    const origin = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '');
    return `${origin}${path}`;
  }
  return path;
}
