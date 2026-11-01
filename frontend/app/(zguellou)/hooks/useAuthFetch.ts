'use client';

import { useAuth } from '@/app/(zguellou)/providers/AuthProvider';

export function useAuthFetch() {
  const { getAccessToken, refreshToken, clearAuth } = useAuth();

  const authFetch = async (input: string, init: RequestInit = {}, isRetry = false): Promise<Response> => {
      const token = getAccessToken();

      const headers: Record<string, string> = {
        ...(init.headers as Record<string, string> || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      if (!(init.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }

      const res = await fetch(input, {
        ...init,
        credentials: 'include',
        headers,
      });

      if (res.status === 401 && !isRetry) {
        try {
          await refreshToken();
        } catch {
          await clearAuth();
          throw new Error('Session expired');
        }
        return authFetch(input, init, true);
      }

      return res;
    }

  return authFetch;
}