import axios from 'axios';
import { resolvePreviewGet } from '../utils/previewData';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export function isPreviewActive() {
  return sessionStorage.getItem('ll_preview') === 'true';
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ll_token') || sessionStorage.getItem('ll_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Strictly read-only Visual Preview Mode interceptor (never modifies backend logic)
  if (isPreviewActive()) {
    const method = (config.method || 'get').toLowerCase();
    const url = config.url || '';
    const isAuthRealAttempt = url.includes('/auth/login') || url.includes('/auth/register');

    if (!isAuthRealAttempt) {
      if (method === 'get') {
        const demoPayload = resolvePreviewGet(url);
        if (demoPayload) {
          config.adapter = async () => ({
            data: demoPayload,
            status: 200,
            statusText: 'OK (Visual Preview)',
            headers: {},
            config,
          });
        }
      } else {
        config.adapter = async () => {
          const err = new Error(
            'Visual Preview is read-only (demo data). Connect MongoDB & Gemini API in server/.env to save changes.'
          );
          err.response = {
            status: 503,
            data: { success: false, message: err.message },
          };
          throw err;
        };
      }
    }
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
