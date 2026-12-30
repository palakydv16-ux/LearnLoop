import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

function readStoredToken() {
  return localStorage.getItem('ll_token') || sessionStorage.getItem('ll_token') || null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => readStoredToken());
  const [loading, setLoading] = useState(Boolean(readStoredToken()));

  const clearSession = useCallback(() => {
    localStorage.removeItem('ll_token');
    sessionStorage.removeItem('ll_token');
    setToken(null);
    setUser(null);
  }, []);

  const fetchMe = useCallback(async () => {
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
    const handleUnauthorized = () => clearSession();
    window.addEventListener('ll:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('ll:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const storeToken = (newToken, remember = true) => {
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
        isAuthenticated: Boolean(user && token),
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
