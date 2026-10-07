'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { LuX, LuMegaphone } from 'react-icons/lu';
import { toast } from 'sonner';
import { useAuthFetch } from '@/app/(zguellou)/hooks/useAuthFetch';
import Input from '@/components/input';
import { actionButtonStyle } from '@/components/(ctoujana)/dashboard/UniversityDashboard';
import { createPortal } from 'react-dom';

const BASE = process.env.NEXT_PUBLIC_NOTIF_URL!;
const TITLE_MAX = 255;
const CONTENT_MAX = 5000;

export default function AnnouncementModal({ onClose }: { onClose: () => void }) {
  const authFetch = useAuthFetch();
  const locale = useLocale();
  const t = useTranslations('notifications.announcement');
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [contentError, setContentError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const validateTitle = (value: string): string | null => {
    if (!value.trim()) return t('titleRequired');
    if (value.length > TITLE_MAX) return t('titleTooLong', { max: TITLE_MAX });
    return null;
  };

  const validateContent = (value: string): string | null => {
    if (!value.trim()) return t('contentRequired');
    if (value.length > CONTENT_MAX) return t('contentTooLong', { max: CONTENT_MAX });
    return null;
  };

  const onTitleChange = (value: string) => {
    setTitle(value);
    setTitleError(validateTitle(value));
  };

  const onContentChange = (value: string) => {
    setContent(value);
    setContentError(validateContent(value));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy)
        onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  const submit = async () => {
    const tErr = validateTitle(title);
    const cErr = validateContent(content);
    setTitleError(tErr);
    setContentError(cErr);
    if (tErr || cErr) return;

    setBusy(true);
    try {
      const res = await authFetch(`${BASE}/api/announcements`, {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), content: content.trim() }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      const { delivered_to } = await res.json();
      toast.success(t('successToast', { count: delivered_to }));
      onClose();
    } catch (e: any) {
      toast.error(e.message || t('errorToast'));
    } finally {
      setBusy(false);
    }
  };

  const canSubmit = !busy && !titleError && !contentError && title.trim() && content.trim();

    if (!mounted) return null;

  return createPortal(
    <div
      onClick={() => { if (!busy) onClose(); }}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1000] p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border-2 border-(--color-text) w-full max-w-xl md:max-w-2xl relative max-h-[90vh] flex flex-col shadow-[8px_8px_0_0_rgba(0,0,0,0.15)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b-2 border-(--color-text) bg-white z-10">
          <div className="flex items-center gap-3 min-w-0 ltr:pr-4 rtl:pl-4">
            <LuMegaphone size={22} className="shrink-0 stroke-[2.5px]" />
            <h1 className="text-base md:text-xl font-bold uppercase tracking-wide text-(--color-text) truncate">
              {t('modalTitle')}
            </h1>
          </div>
          <button
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="shrink-0 text-(--color-text) hover:bg-gray-100 p-1 border-2 border-transparent hover:border-(--color-text) transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LuX size={24} className="stroke-[3px]" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-4 md:p-6 flex flex-col gap-5 custom-scrollbar">
          <Input
            inputDir={dir}
            label={t('titleLabel')}
            type="text"
            value={title}
            error={titleError}
            onChange={(e) => onTitleChange(e.target.value)}
          />
          <Input
            inputDir={dir}
            label={t('contentLabel')}
            multiline
            value={content}
            error={contentError}
            onChange={(e) => onContentChange(e.target.value)}
          />
        </div>

        {/* Footer */}
        <div className="p-4 md:p-6 border-t-2 border-(--color-text) bg-white flex justify-end gap-4 z-10">
          <button
            onClick={submit}
            disabled={!canSubmit}
            className={`${actionButtonStyle} rtl:flex-row-reverse bg-(--color-accent-soft) disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none`}
          >
            <p className="md:block">{busy ? t('sending') : t('send')}</p>
            <LuMegaphone size={16} className="stroke-[3px] md:stroke-2" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}