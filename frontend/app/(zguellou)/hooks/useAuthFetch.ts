'use client';

import { useCallback } from 'react';
import { useAuth } from '@/app/(zguellou)/providers/AuthProvider';

export function useAuthFetch() {
  const { accessToken, refreshToken, clearAuth } = useAuth();

  const authFetch = useCallback(
    async (input: string, init: RequestInit = {}, isRetry = false): Promise<Response> => {
      const headers: Record<string, string> = {
        ...(init.headers as Record<string, string> || {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      };

      // Don't set Content-Type for FormData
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
          await refreshToken(); // gets a new access token
        } catch {
          await clearAuth();
          throw new Error('Session expired');
        }
        return authFetch(input, init, true); // retry once with fresh token
      }

      return res;
    },
    [accessToken, refreshToken, clearAuth]
  );

  return authFetch;
}