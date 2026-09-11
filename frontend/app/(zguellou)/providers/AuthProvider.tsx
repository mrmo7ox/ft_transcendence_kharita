'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isInitialized: boolean;
  setAuth: (token: string, user: User) => void;
  clearAuth: () => void;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

let refreshPromise: Promise<void> | null = null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const router = useRouter();

  const refreshToken = useCallback(async (): Promise<void> => {
    if (refreshPromise) return refreshPromise;

    refreshPromise = (async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      try {
        const refreshRes = await fetch(
          `${process.env.NEXT_PUBLIC_AUTH_API_URL}/api/auth/refresh`,
          {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            signal: controller.signal,
          }
        );

        clearTimeout(timeoutId);

        if (!refreshRes.ok) {
          throw new Error('Refresh failed');
        }

        const refreshData = await refreshRes.json();
        const newAccessToken = refreshData.accessToken;

        const validateRes = await fetch(
          `${process.env.NEXT_PUBLIC_AUTH_API_URL}/api/auth/validate`,
          {
            method: 'GET',
            credentials: 'include',
            headers: {
              'Authorization': `Bearer ${newAccessToken}`,
              'Content-Type': 'application/json',
            },
            signal: controller.signal,
          }
        );

        clearTimeout(timeoutId);

        if (!validateRes.ok) {
          throw new Error('Validation failed');
        }

        const validateData = await validateRes.json();
        setAccessToken(newAccessToken);
        setUser(validateData.user);
      } catch (error) {
        setAccessToken(null);
        setUser(null);
        throw error;
      } finally {
        clearTimeout(timeoutId);
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  }, []);

  // Initialisation: on app load, try to refresh the token
  useEffect(() => {
    const initAuth = async () => {
      try {
        await refreshToken();
      } catch {
        setAccessToken(null);
        setUser(null);
      } finally {
        setIsInitialized(true);
      }
    };

    initAuth();
  }, [refreshToken]);

  const setAuth = (token: string, user: User) => {
    setAccessToken(token);
    setUser(user);
  };

  const clearAuth = useCallback(async (): Promise<void> => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_AUTH_API_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      setAccessToken(null);
      setUser(null);
      router.replace('/login');
    }
  }, [accessToken, router]);

  return (
    <AuthContext.Provider
      value={{ user, accessToken, isInitialized, setAuth, clearAuth, refreshToken }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}