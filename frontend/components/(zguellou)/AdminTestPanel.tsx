'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSocket } from '@/app/(zguellou)/providers/SocketProvider';
import { useAuthFetch } from '@/app/(zguellou)/hooks/useAuthFetch';

type Req = {
  id: string;
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  title: string;
  content: string;
  created_at: string;
};

const BASE = process.env.NEXT_PUBLIC_NOTIF_URL!;

export default function AdminTestPanel() {
  const authFetch = useAuthFetch();
  const socket = useSocket();
  const [requests, setRequests] = useState<Req[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msgFor, setMsgFor] = useState<Record<string, string>>({});
  const [announceStatus, setAnnounceStatus] = useState<string>('');

    const sendAnnouncement = async () => {
    setAnnounceStatus('');
    try {
        const res = await authFetch(`${BASE}/api/announcements`, {
          method: 'POST',
          body: JSON.stringify({
              title: 'Test announcement',
              content: `Broadcast at ${new Date().toLocaleTimeString()}`,
          }),
        });
        if (!res.ok) {
            const body = await res.json().catch(() => ({}));
            throw new Error(body.error || `HTTP ${res.status}`);
        }
        const { delivered_to } = await res.json();
        setAnnounceStatus(`Sent to ${delivered_to} users. Check any user's bell.`);
    } catch (e: any) {
        setAnnounceStatus(`Failed: ${e.message}`);
    } finally {
        setTimeout(() => setAnnounceStatus(''), 5000);
    }
    };

  const load = useCallback(async () => {
    const res = await authFetch(`${BASE}/api/requests/unfulfilled`);
    if (res.ok) {
      const { requests } = await res.json();
      setRequests(requests);
    }
  }, [authFetch]);

  useEffect(() => {
    if (!socket) return;
    load();

    const onNew = (r: Req) => setRequests((prev) => [...prev, r]);
    const onDone = ({ id }: { id: string }) =>
      setRequests((prev) => prev.filter((x) => x.id !== id));

    socket.on('connect', load);
    socket.on('request:new', onNew);
    socket.on('request:fulfilled', onDone);

    return () => {
      socket.off('connect', load);
      socket.off('request:new', onNew);
      socket.off('request:fulfilled', onDone);
    };
  }, [socket, load]);

  const fulfill = async (id: string, status: 'approved' | 'rejected') => {
    const admin_message = msgFor[id]?.trim();
    if (!admin_message) {
      alert('Type a message first.');
      return;
    }
    setBusyId(id);
    try {
      const res = await authFetch(`${BASE}/api/requests/${id}/fulfill`, {
        method: 'POST',
        body: JSON.stringify({ status, admin_message }),
      });
      if (res.status === 409) {
        alert('Another admin already handled this one.');
        setRequests((prev) => prev.filter((x) => x.id !== id));
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      // The socket 'request:fulfilled' event removes it for all admins, including us.
    } catch (e: any) {
      alert(e.message || 'Failed');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="border-2 border-(--color-text) p-4">
      <p className="text-sm font-bold mb-3">
        🧪 Test: unfulfilled requests ({requests.length})
      </p>

      {requests.length === 0 && (
        <p className="text-sm opacity-60">Nothing pending.</p>
      )}

      <div className="border-2 border-(--color-text) p-4 mb-4">
        <p className="text-sm font-bold mb-2">broadcast announcement</p>
        <p className="text-xs opacity-70 mb-3">
            Sends to every user via <code>/api/announcements</code>. Also creates one
            notification row per user, so it survives reload.
        </p>
        <button
            type="button"
            onClick={sendAnnouncement}
            className="px-3 py-1.5 border-2 border-(--color-text) bg-(--color-highlight) text-sm"
        >
            Send test announcement
        </button>
        {announceStatus && (
            <p className="mt-2 text-xs opacity-80">{announceStatus}</p>
        )}
    </div>

      <ul className="space-y-3">
        {requests.map((r) => (
          <li key={r.id} className="border-2 border-(--color-text) p-3">
            <p className="font-bold text-sm">{r.title}</p>
            <p className="text-xs opacity-70 mb-2">
              from {r.first_name ?? 'user'} {r.last_name ?? ''} · {r.id.slice(0, 8)}
            </p>
            <p className="text-sm mb-3">{r.content}</p>

            <input
              type="text"
              placeholder="Your reply to the user…"
              value={msgFor[r.id] ?? ''}
              onChange={(e) =>
                setMsgFor((m) => ({ ...m, [r.id]: e.target.value }))
              }
              className="w-full border-2 border-(--color-text) p-2 text-sm mb-2"
            />

            <div className="flex gap-2">
              <button
                type="button"
                disabled={busyId === r.id}
                onClick={() => fulfill(r.id, 'approved')}
                className="px-3 py-1.5 border-2 border-(--color-text) bg-(--color-highlight) text-sm disabled:opacity-50"
              >
                Approve
              </button>
              <button
                type="button"
                disabled={busyId === r.id}
                onClick={() => fulfill(r.id, 'rejected')}
                className="px-3 py-1.5 border-2 border-(--color-text) text-sm disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}