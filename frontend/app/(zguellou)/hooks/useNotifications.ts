'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSocket } from '../providers/SocketProvider';
import { useAuth } from '../providers/AuthProvider';
import { useAuthFetch } from '../hooks/useAuthFetch';

export type Notif = {
  id: string;
  type: 'request_received' | 'request_reply' | 'announcement';
  title: string;
  content: string;
  payload: { request_id?: string; status?: 'approved' | 'rejected' };
  read_at: string | null;
  created_at: string;
};

export type UnfulfilledRequest = {
  id: string;
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  title: string;
  content: string;
  created_at: string;
};

const BASE = process.env.NEXT_PUBLIC_NOTIF_URL!;

export function useNotifications() {
  const socket = useSocket();
  const authFetch = useAuthFetch();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';

  const [notifications, setNotifications] = useState<Notif[]>([]);
  const [unfulfilledRequests, setUnfulfilledRequests] = useState<UnfulfilledRequest[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [requestsCount, setRequestsCount] = useState(0);
  const fetchedRef = useRef(false);

  const fetchAll = useCallback(async () => {
    try {
      const calls: Promise<Response>[] = [
        authFetch(`${BASE}/api/notifications?limit=30`),
        authFetch(`${BASE}/api/notifications/unread-count`),
      ];
      if (isAdmin) calls.push(authFetch(`${BASE}/api/requests/unfulfilled`));

      const [listRes, countRes, reqRes] = await Promise.all(calls);

      if (listRes.ok) {
        const { notifications } = await listRes.json();
        setNotifications(notifications);
      }
      if (countRes.ok) {
        const { count } = await countRes.json();
        setUnreadCount(count);
      }
      if (isAdmin && reqRes?.ok) {
        const { requests } = await reqRes.json();
        setUnfulfilledRequests(requests);
        setRequestsCount(requests.length);
      }
    } catch {
      // transient - next 'connect' retries
    }
  }, [authFetch, isAdmin]);

  useEffect(() => {
    if (!socket || fetchedRef.current) return;
    fetchedRef.current = true;

    fetchAll();

    const onConnect = () => fetchAll();
    const onNew = (n: Notif) => {
      setNotifications((prev) => [n, ...prev].slice(0, 50));
      setUnreadCount((c) => c + 1);
    };
    const onRead = ({ id }: { id: string }) => {
      const now = new Date().toISOString();
      setNotifications((prev) => prev.map((x) => (x.id === id ? { ...x, read_at: now } : x)));
      setUnreadCount((c) => Math.max(0, c - 1));
    };
    const onAllRead = () => {
      const now = new Date().toISOString();
      setNotifications((prev) => prev.map((x) => ({ ...x, read_at: now })));
      setUnreadCount(0);
    };

    // admin-specific live events
    const onReqNew = (r: UnfulfilledRequest) => {
      setUnfulfilledRequests((prev) => [...prev, r]);
      setRequestsCount((c) => c + 1);
    };
    const onReqDone = ({ id }: { id: string }) => {
      setUnfulfilledRequests((prev) => {
        const next = prev.filter((x) => x.id !== id);
        setRequestsCount(next.length);
        return next;
      });
    };

    socket.on('connect', onConnect);
    socket.on('notification:new', onNew);
    socket.on('notification:read', onRead);
    socket.on('notification:all_read', onAllRead);
    if (isAdmin) {
      socket.on('request:new', onReqNew);
      socket.on('request:fulfilled', onReqDone);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('notification:new', onNew);
      socket.off('notification:read', onRead);
      socket.off('notification:all_read', onAllRead);
      socket.off('request:new', onReqNew);
      socket.off('request:fulfilled', onReqDone);
    };
  }, [socket, fetchAll, isAdmin]);

  const markRead = useCallback(
    async (id: string) => {
      await authFetch(`${BASE}/api/notifications/${id}/read`, { method: 'POST' });
    },
    [authFetch]
  );

  const markAllRead = useCallback(async () => {
    await authFetch(`${BASE}/api/notifications/read-all`, { method: 'POST' });
  }, [authFetch]);

  const totalBadge = unreadCount + requestsCount;

  return {
    notifications,
    unfulfilledRequests,
    unreadCount,
    requestsCount,
    totalBadge,
    markRead,
    markAllRead,
    refresh: fetchAll,
  };
}