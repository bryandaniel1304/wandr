import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, getApiBase, setApiBase } from './api';
import type { User } from './types';

const TOKEN_KEY = 'wandr.token';
const URL_KEY = 'wandr.api';

type AuthValue = {
  ready: boolean;
  token: string | null;
  user: User | null;
  apiUrl: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  setApiUrl: (url: string) => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [apiUrl, setApiUrlState] = useState(getApiBase());

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const savedUrl = await AsyncStorage.getItem(URL_KEY);
        if (savedUrl) {
          setApiBase(savedUrl);
          if (alive) setApiUrlState(savedUrl);
        }
        const saved = await AsyncStorage.getItem(TOKEN_KEY);
        if (!saved) return;
        const me = await api<{ user: User }>('/api/me', { token: saved });
        if (!alive) return;
        setToken(saved);
        setUser(me.user);
      } catch {
        await AsyncStorage.removeItem(TOKEN_KEY);
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    await AsyncStorage.setItem(TOKEN_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
  }, []);

  const logout = useCallback(async () => {
    if (token) {
      api('/api/auth/logout', { method: 'POST', token }).catch(() => undefined);
    }
    await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, [token]);

  const setApiUrl = useCallback(async (url: string) => {
    setApiBase(url);
    setApiUrlState(getApiBase());
    await AsyncStorage.setItem(URL_KEY, getApiBase());
  }, []);

  const value = useMemo(
    () => ({ ready, token, user, apiUrl, login, logout, setUser, setApiUrl }),
    [ready, token, user, apiUrl, login, logout, setApiUrl],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('Auth missing');
  return ctx;
}
