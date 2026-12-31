import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, isPreviewActive } from '../services/api';
import { clearGuestState, getGuestUser, resetGuestState } from '../utils/guestStore';

const AuthContext = createContext(null);

function readStoredToken() {
  return localStorage.getItem('ll_token') || sessionStorage.getItem('ll_token') || null;
}

export function AuthProvider({ children }) {
  const [isPreviewMode, setIsPreviewMode] = useState(() => isPreviewActive());
  const [user, setUser] = useState(() => (isPreviewActive() ? getGuestUser() : null));
  const [token, setToken] = useState(() => (isPreviewActive() ? 'guest-demo-session' : readStoredToken()));
  const [loading, setLoading] = useState(() => (isPreviewActive() ? false : Boolean(readStoredToken())));
  const [demoVersion, setDemoVersion] = useState(0);

  const clearSession = useCallback(() => {
    localStorage.removeItem('ll_token');
    sessionStorage.removeItem('ll_token');
    clearGuestState();
    setIsPreviewMode(false);
    setToken(null);
    setUser(null);
  }, []);

  const enterPreviewMode = useCallback(() => {
    sessionStorage.setItem('ll_preview', 'true');
    const guestUser = getGuestUser();
    setIsPreviewMode(true);
    setToken('guest-demo-session');
    setUser(guestUser);
    setLoading(false);
  }, []);

  const resetDemoMode = useCallback(() => {
    const fresh = resetGuestState();
    setUser(fresh.user);
    setDemoVersion((v) => v + 1);
    return fresh.user;
  }, []);

  const fetchMe = useCallback(async () => {
    if (isPreviewActive()) {
      const guestUser = getGuestUser();
      setIsPreviewMode(true);
      setToken('guest-demo-session');
      setUser(guestUser);
      setLoading(false);
      return guestUser;
    }
    if (!readStoredToken()) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data.user);
      return data.data.user;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  useEffect(() => {
    const handleUnauthorized = () => {
      if (!isPreviewActive()) clearSession();
    };
    window.addEventListener('ll:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('ll:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const storeToken = (newToken, remember = true) => {
    clearGuestState();
    setIsPreviewMode(false);
    localStorage.removeItem('ll_token');
    sessionStorage.removeItem('ll_token');
    if (remember) {
      localStorage.setItem('ll_token', newToken);
    } else {
      sessionStorage.setItem('ll_token', newToken);
    }
    setToken(newToken);
  };

  const login = async ({ email, password, remember = true }) => {
    const { data } = await api.post('/auth/login', { email, password });
    storeToken(data.data.token, remember);
    setUser(data.data.user);
    return data.data.user;
  };

  const register = async ({ name, email, password, confirmPassword }) => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
    const { data } = await api.post('/auth/register', {
      name,
      email,
      password,
      confirmPassword,
      timezone,
    });
    storeToken(data.data.token, true);
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = async () => {
    if (isPreviewActive()) {
      clearSession();
      return;
    }
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network error on logout
    } finally {
      clearSession();
    }
  };

  const updateUserState = (nextUser) => {
    setUser(nextUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isPreviewMode,
        demoVersion,
        isAuthenticated: Boolean(user && token),
        enterPreviewMode,
        resetDemoMode,
        login,
        register,
        logout,
        refreshUser: fetchMe,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
