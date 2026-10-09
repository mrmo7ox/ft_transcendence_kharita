'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import Input from '@/components/input';
import FullButton from '@/components/full-button';
import ArrowRightIcon from '@/public/icons/auth/ArrowRight';
import { useAuth } from '@/app/(zguellou)/providers/AuthProvider';
import { useAuthFetch } from '@/app/(zguellou)/hooks/useAuthFetch';

const BASE = process.env.NEXT_PUBLIC_NOTIF_URL!;
const TITLE_MAX = 255;
const CONTENT_MAX = 5000;

type Category = 'bug' | 'wrong_info' | 'missing_info' | 'ux' | 'other';

const CATEGORIES: Category[] = ['bug', 'wrong_info', 'missing_info', 'ux', 'other'];

export default function ReportModal({ onClose }: { onClose: () => void }) {
  const t = useTranslations('report');
  const locale = useLocale();
  const isArabic = locale === 'ar';
  const { user } = useAuth();
  const authFetch = useAuthFetch();

  const [category, setCategory] = useState<Category>('bug');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string; email?: string }>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [loading, onClose]);

  const validate = () => {
    const errs: typeof errors = {};
    if (!title.trim()) 
        errs.title = t('errors.titleRequired');
    else if (title.length > TITLE_MAX)
      errs.title = t('errors.titleTooLong', { max: TITLE_MAX });

    if (!content.trim()) 
        errs.content = t('errors.contentRequired');
    else if (content.length > CONTENT_MAX)
      errs.content = t('errors.contentTooLong', { max: CONTENT_MAX });
    // Email is only validated when anonymous and they typed something
    if (!user && email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = t('errors.emailInvalid');
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

    const submit = async () => {
        if (loading || !validate()) 
            return;
        setLoading(true);
        try {
            const res = await authFetch(`${BASE}/api/reports`, {
                method: 'POST',
                body: JSON.stringify({
                    category,
                    title: title.trim(),
                    content: content.trim(),
                    email: user ? undefined : (email.trim() || undefined),
                    source_url:
                    typeof window !== 'undefined' ? window.location.href : undefined,
                }),
            });

            if (!res.ok) {
                const body = await res.json().catch(() => ({}));

                // Shape 1: validation errors → { errors: [{ field, message }, ...] }
                if (Array.isArray(body.errors)) {
                    const fieldErrors: typeof errors = {};
                    for (const { field, message } of body.errors) {
                        if (field === 'title' || field === 'content' || field === 'email') {
                            fieldErrors[field] = message;
                        }
                        // 'category' and 'source_url' can't fail in the UI (buttons + auto),
                        // so we don't need to render those — but if you want to catch them,
                        // add them to `errors` type and a fallback display.
                    }
                    setErrors(fieldErrors);

                    // If nothing mapped to a visible field, still surface something.
                    if (Object.keys(fieldErrors).length === 0) {
                        toast.error(body.errors[0]?.message || t('errorToast'));
                    }
                    return;
                }
                // Shape 2: business error → { error: "..." }
                throw new Error(body.error || `HTTP ${res.status}`);
            }

            toast.success(t('successToast'));
            onClose();
        } catch (e: any) {
            toast.error(e.message || t('errorToast'));
        } finally {
            setLoading(false);
        }
    };

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-999 bg-black/60 p-4 overflow-y-auto"
      onClick={() => !loading && onClose()}
    >
      <div className="flex min-h-full items-center justify-center">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          className="w-full sm:max-w-[70%] lg:max-w-[50%] bg-(--color-surface) border-2 border-(--color-text) shadow-[4px_4px_0_0_var(--color-text)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-(--color-highlight) border-b-[3px] border-b-black p-6 sm:p-8">
            <h1
              id="report-modal-title"
              className="uppercase font-black leading-none tracking-tight text-4xl sm:text-5xl lg:text-6xl"
            >
              {t('title')}
            </h1>
            <p className="mt-4 uppercase text-xs tracking-[0.25em] font-mono">
              {t('kicker')}
            </p>
          </div>

          {/* Body */}
          <div className="p-6 sm:p-8 flex flex-col gap-5">
            {/* Category */}
            <div className="flex flex-col gap-3">
              <p className="text-sm font-bold uppercase tracking-wide">
                {t('categoryLabel')}
              </p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => {
                  const active = category === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      aria-pressed={active}
                      className={`px-4 py-2 border-2 border-(--color-text) font-semibold uppercase text-xs cursor-pointer transition-colors hover:shadow-[3px_3px_0_0_rgba(0,0,0,0.15)] ${
                        active ? 'bg-(--color-highlight)' : 'bg-(--color-surface)'
                      }`}
                    >
                      {t(`categories.${c}`)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Title */}
            <Input
              label={t('titleLabel') + "*"}
              type="text"
              value={title}
              error={errors.title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
              }}
            />

            {/* Content */}
            <Input
              label={t('contentLabel') + "*"}
              multiline
              value={content}
              error={errors.content}
              onChange={(e) => {
                setContent(e.target.value);
                if (errors.content) setErrors((p) => ({ ...p, content: undefined }));
              }}
            />

            {/* Email — anonymous only */}
            {!user && (
              <div>
                <Input
                  label={t('emailLabel')}
                  type="email"
                  value={email}
                  error={errors.email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                />
                <p className="mt-2 text-xs text-(--color-muted)">{t('emailHelper')}</p>
              </div>
            )}

            {/* Footer buttons — same layout as DeleteAccountModal */}
            <div className="flex flex-col md:flex-row gap-3 mt-1">
              <FullButton
                onClick={submit}
                disabled={loading}
                backgroundColor="var(--color-highlight)"
                className="md:flex-1 justify-between h-16 text-[15px] sm:text-xl flex-row!"
              >
                {(loading ? t('submitting') : t('submit')).toUpperCase()}
                <ArrowRightIcon
                  className={`h-7 transition-transform ${isArabic ? 'rotate-180' : ''}`}
                />
              </FullButton>

              <FullButton
                onClick={onClose}
                disabled={loading}
                backgroundColor="var(--color-grey)"
                className="max-sm:hidden justify-center h-16 text-[15px] sm:text-xl"
              >
                {t('cancel').toUpperCase()}
              </FullButton>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}