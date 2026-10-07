'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthProvider';

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user, getAccessToken, refreshToken, clearAuth } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!user) return;

    const token = getAccessToken();
    if (!token) 
        return;

    const s = io(process.env.NEXT_PUBLIC_NOTIF_URL!, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
    });

    // If the server rejects the handshake because the access token expired,
    // refresh it once and retry. If refresh fails, log the user out.
    s.on('connect_error', async (err) => {
      if (err.message !== 'unauthorized') 
        return;
      try {
        await refreshToken();
        s.auth = { token: getAccessToken() };
        s.connect();
      } catch {
        await clearAuth();
      }
    });

    setSocket(s);

    return () => {
      s.removeAllListeners();
      s.disconnect();
      setSocket(null);
    };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);