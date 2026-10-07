'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useNotifications } from '@/app/(zguellou)/hooks/useNotifications';
import BellIcon from '@/public/icons/navbar/BellIcon';

function formatTimeAgo(iso: string, t: ReturnType<typeof useTranslations>) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return t('timeAgo.now');
  if (s < 3600) return t('timeAgo.minutes', { count: Math.floor(s / 60) });
  if (s < 86400) return t('timeAgo.hours', { count: Math.floor(s / 3600) });
  return t('timeAgo.days', { count: Math.floor(s / 86400) });
}

export default function NotificationsDropdown({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const t = useTranslations('notifications');
  const { notifications, unfulfilledRequests, totalBadge, unreadCount, markAllRead } = useNotifications();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const isEmpty = notifications.length === 0 && unfulfilledRequests.length === 0;

  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) {
      markAllRead();
    }
    wasOpen.current = open;
  }, [open, markAllRead]);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={t('title')}
        onClick={onToggle}
        className={`hidden md:grid relative h-10 w-10 cursor-pointer place-items-center border-2 hover:bg-(--color-light) ${
          open
            ? 'border-(--color-text) rounded-none'
            : 'border-transparent hover:border-(--color-text)'
        }`}
      >
        <BellIcon aria-hidden="true" width={23} height={23} />
        {totalBadge > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 grid place-items-center rounded-full bg-(--color-highlight) text-(--color-text) text-[11px] font-bold border-2 border-(--color-text)">
            {totalBadge > 99 ? '99+' : totalBadge}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute ltr:right-0 rtl:left-0 top-[calc(100%+6px)] z-50 w-80 max-h-96 overflow-y-auto border-2 border-(--color-text) bg-(--color-surface) shadow-[4px_4px_0_0_var(--color-text)]">
          <div className="flex items-center justify-between px-3 py-2 border-b-2 border-(--color-text)">
            <span className="text-sm font-bold">{t('title')}</span>
            {unreadCount > 0 && (
              <span className="text-[11px] opacity-60">
                {t('unreadCount', { count: unreadCount })}
              </span>
            )}
          </div>

          {/* Admin: unfulfilled requests section */}
          {unfulfilledRequests.length > 0 && (
            <div className="border-b-2 border-(--color-text)">
              <p className="px-3 py-2 text-xs font-bold uppercase opacity-70">
                {t('unfulfilledRequests', { count: unfulfilledRequests.length })}
              </p>
              <ul dir="ltr">
                {unfulfilledRequests.map((r) => (
                  <li
                    key={r.id}
                    // onClick={() => {
                    //   onToggle();
                    //   router.push('/dashboard');
                    // }}
                    className="p-3 border-b border-(--color-text)/20 cursor-pointer bg-(--color-highlight)/30 hover:bg-(--color-highlight)/60"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <p className="text-sm font-bold">{r.title}</p>
                      <span dir="auto" className="text-[11px] opacity-60 shrink-0">
                        {formatTimeAgo(r.created_at, t)}
                      </span>
                    </div>
                    <p className="text-xs opacity-70 mt-0.5">
                      {t('fromUser', {
                        firstName: r.first_name ?? '',
                        lastName: r.last_name ?? '',
                      })}
                    </p>
                    <p className="text-xs mt-1 line-clamp-2">{r.content}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Notifications list */}
          {isEmpty ? (
            <p className="p-4 text-sm opacity-60">{t('emptyAll')}</p>
          ) : notifications.length === 0 ? (
            <p className="p-4 text-xs opacity-60">{t('emptyNotifications')}</p>
          ) : (
            <ul dir="ltr">
              {notifications.map((n) => {
                const expanded = expandedIds.has(n.id);
                return (
                  <li
                    key={n.id}
                    onClick={() => toggleExpand(n.id)}
                    className={`p-3 border-b border-(--color-text)/20 cursor-pointer ${
                      n.read_at
                        ? 'hover:bg-(--color-light)'
                        : n.type === 'announcement'
                          ? 'bg-(--color-highlight)/60 hover:bg-(--color-highlight)/80'
                          : 'bg-(--color-accent-soft)/60 hover:bg-(--color-accent-soft)/80'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <p className="text-sm font-bold break-all">{n.title}</p>
                      <span dir="auto" className="text-[11px] opacity-60 shrink-0">
                        {formatTimeAgo(n.created_at, t)}
                      </span>
                    </div>
                    <p
                      className={`text-xs mt-1 whitespace-pre-wrap break-words ${
                        expanded ? '' : 'line-clamp-3'
                      }`}
                    >
                      {n.content}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}