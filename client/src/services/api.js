import axios from 'axios';
import {
  getGuestSessionId,
  handleGuestLocalRequest,
  loadGuestState,
  saveGuestChatExchange,
  saveGuestLibraryQuizResult,
} from '../utils/guestStore';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '');

export function isPreviewActive() {
  return sessionStorage.getItem('ll_preview') === 'true';
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

// Separate axios instance without the guest interceptor for real /api/guest/* calls
const realApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ll_token') || sessionStorage.getItem('ll_token');
  if (token && !isPreviewActive()) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Strictly isolated Interactive Guest Demo Mode adapter
  // Registered-user requests (when isPreviewActive() is false) never enter this branch.
  if (isPreviewActive()) {
    const method = (config.method || 'get').toLowerCase();
    const url = config.url || '';
    const clean = url.split('?')[0];
    const isRealAuthAttempt =
      clean === '/auth/login' || clean === '/auth/register' || clean === '/auth/capabilities';

    if (!isRealAuthAttempt && !clean.startsWith('/guest/')) {
      const guestHeaders = { 'x-guest-session': getGuestSessionId() };

      // 1. Live AI status via isolated public backend endpoint
      if (method === 'get' && clean === '/ai/status') {
        config.adapter = async () => {
          const res = await realApi.get('/guest/status', { headers: guestHeaders });
          return { ...res, config };
        };
        return config;
      }

      // 2. Live Loop AI Chat & Study Plan generation via real backend Gemini API
      if (method === 'post' && clean === '/ai/chat') {
        config.adapter = async () => {
          const payload = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
          const state = loadGuestState();
          const chat = payload.chatId ? state.chats.find((c) => c._id === payload.chatId) : null;
          const history = (chat?.messages || []).slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          }));
          const subjectsList = state.subjects.map((s) => s.name).join(', ') || 'None yet';
          const res = await realApi.post(
            '/guest/ai/chat',
            {
              message: payload.message,
              planMode: Boolean(payload.planMode),
              history,
              studentContext: `Guest Demo Student. Subjects: ${subjectsList}. Streak: ${state.user.currentStreak} days.`,
            },
            { headers: guestHeaders }
          );
          const saved = saveGuestChatExchange({
            chatId: payload.chatId || null,
            userText: payload.message,
            assistantMessage: res.data.data.assistantMessage,
          });
          return {
            data: { success: true, data: saved },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          };
        };
        return config;
      }

      if (method === 'post' && clean === '/ai/study-plan') {
        config.adapter = async () => {
          const res = await realApi.post('/guest/ai/study-plan', config.data, { headers: guestHeaders });
          return { ...res, config };
        };
        return config;
      }

      // 3. Live AI MCQ generation via isolated backend Gemini endpoint
      if (method === 'post' && clean === '/quizzes/generate') {
        config.adapter = async () => {
          const res = await realApi.post('/guest/quizzes/generate', config.data, { headers: guestHeaders });
          return { ...res, config };
        };
        return config;
      }

      // 4. Library quiz fetch & server-side grading via /api/guest/quizzes/*
      const quizGetMatch = /^\/quizzes\/(guest-lib-\d+)$/.exec(clean);
      if (method === 'get' && quizGetMatch) {
        config.adapter = async () => {
          const res = await realApi.get(`/guest/quizzes/${quizGetMatch[1]}`, { headers: guestHeaders });
          return { ...res, config };
        };
        return config;
      }
      const quizSubmitMatch = /^\/quizzes\/(guest-lib-\d+)\/submit$/.exec(clean);
      if (method === 'post' && quizSubmitMatch) {
        config.adapter = async () => {
          const payload = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
          const res = await realApi.post(`/guest/quizzes/${quizSubmitMatch[1]}/grade`, payload, {
            headers: guestHeaders,
          });
          const localSaved = saveGuestLibraryQuizResult(res.data.data);
          return {
            data: {
              success: true,
              message: res.data.message,
              data: localSaved,
            },
            status: 201,
            statusText: 'Created',
            headers: {},
            config,
          };
        };
        return config;
      }

      // 5. All other interactive CRUD handled in sessionStorage Guest Store
      config.adapter = async () => {
        const result = handleGuestLocalRequest({
          method,
          url,
          data: config.data,
          params: config.params,
        });
        if (result) {
          return {
            data: result.data,
            status: result.status,
            statusText: 'OK (Guest Demo)',
            headers: {},
            config,
          };
        }
        const err = new Error('This action requires a registered LearnLoop account.');
        err.response = { status: 403, data: { success: false, message: err.message } };
        throw err;
      };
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
      if (!isAuthCheck && !isPreviewActive()) {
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
