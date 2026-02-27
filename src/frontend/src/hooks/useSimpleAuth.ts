import { useState, useEffect, useCallback } from 'react';

const SESSION_KEY = 'school_auth_token';
const VALID_USER_ID = 'thillairajan';
const VALID_PASSWORD = 'jeranthillai12';

export function useSimpleAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem(SESSION_KEY) === 'authenticated';
  });

  useEffect(() => {
    const stored = sessionStorage.getItem(SESSION_KEY) === 'authenticated';
    setIsAuthenticated(stored);
  }, []);

  const login = useCallback((userId: string, password: string): boolean => {
    if (userId === VALID_USER_ID && password === VALID_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, 'authenticated');
      setIsAuthenticated(true);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setIsAuthenticated(false);
  }, []);

  return { isAuthenticated, login, logout };
}
