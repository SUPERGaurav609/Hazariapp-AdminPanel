import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loginAdmin } from '../api/authApi.js';
import { clearAdminSession, getTokenExpiry, readAdminSession, saveAdminSession } from './authStorage.js';

const AdminAuthContext = createContext(null);
const MAX_TIMEOUT_MS = 2147483647;

export function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(() => readAdminSession());

  const login = useCallback(async (email, password) => {
    const result = await loginAdmin(email, password);
    if (!result?.token || !result?.admin) {
      throw new Error('Invalid login response from server');
    }
    const newSession = { token: result.token, admin: result.admin };
    saveAdminSession(newSession);
    setSession(newSession);
  }, []);

  const logout = useCallback(() => {
    clearAdminSession();
    setSession(null);
  }, []);

  const updateAdminSession = useCallback((admin, token) => {
    const currentSession = readAdminSession();
    if (!currentSession) return;
    const updatedSession = {
      ...currentSession,
      admin: admin || currentSession.admin,
      token: token || currentSession.token,
    };
    saveAdminSession(updatedSession);
    setSession(updatedSession);
  }, []);

  useEffect(() => {
    if (!session?.token) return undefined;
    const rawDelay = Math.max(0, getTokenExpiry(session.token) - Date.now());
    const delay = Math.min(rawDelay, MAX_TIMEOUT_MS);
    const timer = window.setTimeout(logout, delay);
    return () => window.clearTimeout(timer);
  }, [session, logout]);

  useEffect(() => {
    window.addEventListener('admin:unauthorized', logout);
    return () => window.removeEventListener('admin:unauthorized', logout);
  }, [logout]);

  const value = useMemo(() => ({ session, login, logout, updateAdminSession }), [session, login, logout, updateAdminSession]);
  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return context;
}
