'use client';

import { useAuthFetch } from '@/app/(zguellou)/hooks/useAuthFetch';
import { useState } from 'react';

export default function TestRequestButton() {
  const authFetch = useAuthFetch();
  const [status, setStatus] = useState<'idle' | 'busy' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');

  const send = async () => {
    setStatus('busy');
    setMsg('');
    try {
      const res = await authFetch(`${process.env.NEXT_PUBLIC_NOTIF_URL}/api/requests`, {
        method: 'POST',
        body: JSON.stringify({
          title: 'Test request',
          content: `Sent from user page at ${new Date().toLocaleTimeString()}`,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      setStatus('ok');
      setMsg('Request sent. Admins should see it live.');
    } catch (e: any) {
      setStatus('err');
      setMsg(e.message || 'Failed');
    } finally {
      setTimeout(() => setStatus('idle'), 4000);
    }
  };

  return (
    <div className="border-2 border-(--color-text) p-4">
      <p className="text-sm font-bold mb-2">🧪 Test: submit a request</p>
      <button
        type="button"
        onClick={send}
        disabled={status === 'busy'}
        className="px-4 py-2 border-2 border-(--color-text) bg-(--color-highlight) hover:-translate-y-0.5 transition-transform disabled:opacity-50"
      >
        {status === 'busy' ? 'Sending…' : 'Send test request'}
      </button>
      {msg && (
        <p className={`mt-2 text-sm ${status === 'err' ? 'text-red-600' : ''}`}>{msg}</p>
      )}
    </div>
  );
}