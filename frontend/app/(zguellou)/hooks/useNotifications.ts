'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSocket } from '../providers/SocketProvider';
import { useAuth } from '../providers/AuthProvider';
import { useAuthFetch } from '../hooks/useAuthFetch';

export type Notif = {
  id: string;
  type: 'announcement' | 'submission_approved' | 'submission_rejected';
  title: string;
  content: string;
  read_at: string | null;
  created_at: string;
};

export type AdminCounts = {
  universities: number;
  programs: number;
  reports: number;
};

const BASE = process.env.NEXT_PUBLIC_NOTIF_URL!;

export function useNotifications() {
  const socket = useSocket();
  const authFetch = useAuthFetch();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';

  const [notifications, setNotifications] = useState<Notif[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [adminCounts, setAdminCounts] = useState<AdminCounts>({
    universities: 0,
    programs: 0,
    reports: 0,
  });
  const fetchedRef = useRef(false);

  const fetchAll = useCallback(async () => {
    try {
      const calls: Promise<Response>[] = [
        authFetch(`${BASE}/api/notifications?limit=30`),
        authFetch(`${BASE}/api/notifications/unread-count`),
      ];
      if (isAdmin) 
        calls.push(authFetch(`${BASE}/api/admin/counts`));

        const [listRes, countRes, adminRes] = await Promise.allSettled(calls);

        if (listRes.status === 'fulfilled' && listRes.value.ok) {
          const { notifications } = await listRes.value.json();
          setNotifications(notifications);
        }
        if (countRes.status === 'fulfilled' && countRes.value.ok) {
          const { count } = await countRes.value.json();
          setUnreadCount(count);
        }
        if (isAdmin && adminRes.status === 'fulfilled' && adminRes.value.ok) {
          const counts = await adminRes.value.json();
          setAdminCounts({
          universities: counts.universities ?? 0,
          programs: counts.programs ?? 0,
          reports: counts.reports ?? 0,
        });
      }
    } catch {}
  }, [authFetch, isAdmin]);

  const refreshAdminCounts = useCallback(async () => {
    if (!isAdmin) 
      return;
    try {
      const res = await authFetch(`${BASE}/api/admin/counts`);
      if (!res.ok) 
        return;
      const counts = await res.json();
      setAdminCounts({
        universities: counts.universities ?? 0,
        programs: counts.programs ?? 0,
        reports: counts.reports ?? 0,
      });
    } catch {}
  }, [authFetch, isAdmin]);

  useEffect(() => {
    if (!socket || fetchedRef.current) 
      return;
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

    // Admin-only: any of these signals -> refetch the counts
    const onAdminCountsChanged = () => refreshAdminCounts();

    socket.on('connect', onConnect);
    socket.on('notification:new', onNew);
    socket.on('notification:read', onRead);
    socket.on('notification:all_read', onAllRead);
    if (isAdmin) {
      socket.on('university:new', onAdminCountsChanged);
      socket.on('university:reviewed', onAdminCountsChanged);
      socket.on('program:new', onAdminCountsChanged);
      socket.on('program:reviewed', onAdminCountsChanged);
      socket.on('report:new', onAdminCountsChanged);
      socket.on('report:reviewed', onAdminCountsChanged);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('notification:new', onNew);
      socket.off('notification:read', onRead);
      socket.off('notification:all_read', onAllRead);
      socket.off('university:new', onAdminCountsChanged);
      socket.off('university:reviewed', onAdminCountsChanged);
      socket.off('program:new', onAdminCountsChanged);
      socket.off('program:reviewed', onAdminCountsChanged);
      socket.off('report:new', onAdminCountsChanged);
      socket.off('report:reviewed', onAdminCountsChanged);
    };
  }, [socket, fetchAll, refreshAdminCounts, isAdmin]);

  const markRead = useCallback(
    async (id: string) => {
      await authFetch(`${BASE}/api/notifications/${id}/read`, { method: 'POST' });
    },
    [authFetch]
  );

  const markAllRead = useCallback(async () => {
    await authFetch(`${BASE}/api/notifications/read-all`, { method: 'POST' });
  }, [authFetch]);

  const adminTotal =
    adminCounts.universities + adminCounts.programs + adminCounts.reports;

  const totalBadge = unreadCount + (isAdmin ? adminTotal : 0);

  return {
    notifications,
    unreadCount,
    adminCounts,
    totalBadge,
    markRead,
    markAllRead,
    refresh: fetchAll,
    refreshAdminCounts,
  };
}