'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useNotifications } from '@/app/(zguellou)/hooks/useNotifications';
import { useAuth } from '@/app/(zguellou)/providers/AuthProvider';
import BellIcon from '@/public/icons/navbar/BellIcon';

function formatTimeAgo(iso: string, t: ReturnType<typeof useTranslations>) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60)
    return t('timeAgo.now');
  if (s < 3600)
    return t('timeAgo.minutes', { count: Math.floor(s / 60) });
  if (s < 86400)
    return t('timeAgo.hours', { count: Math.floor(s / 3600) });
  return t('timeAgo.days', { count: Math.floor(s / 86400) });
}

const ADMIN_TABS = ['universities', 'programs', 'reports'] as const;

export default function NotificationsDropdown({ open, onToggle, }: { open: boolean; onToggle: () => void; }) {
  const t = useTranslations('notifications');
  const router = useRouter();
  const { user } = useAuth();
  const { notifications, unreadCount, adminCounts, totalBadge, markAllRead } = useNotifications();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const visibleNotifications = isAdmin
    ? notifications.filter((n) => n.type !== 'announcement')
    : notifications;

  const adminTotal = adminCounts.universities + adminCounts.programs + adminCounts.reports;
  const isEmpty = visibleNotifications.length === 0 && adminTotal === 0;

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

          {/* Admin: pending work counts */}
          {isAdmin && (
            <div className="border-b-2 border-(--color-text)">
              <ul>
                {ADMIN_TABS.map((tab) => (
                  <li
                    key={tab}
                    className="flex items-center justify-between px-3 py-2 border-b border-(--color-text)/20 last:border-0 hover:bg-(--color-light)"
                  >
                    <span className="text-sm font-bold">{t(`admin.${tab}`)}</span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 border-2 border-(--color-text) ${adminCounts[tab] !== 0 ? 'bg-(--color-highlight)' : 'bg-(--color-grey)'} min-w-7 text-center`}>
                      {adminCounts[tab]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Notifications list */}
          {!isAdmin && isEmpty ? (
            <p className="p-4 text-sm opacity-60">{t('emptyAll')}</p>
          ) : !isAdmin && visibleNotifications.length === 0 ? (
            <p className="p-4 text-xs opacity-60">{t('emptyNotifications')}</p>
          ) : (
            <ul dir="ltr">
              {visibleNotifications.map((n) => {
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