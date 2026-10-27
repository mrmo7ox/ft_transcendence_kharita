'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { LuMegaphone } from 'react-icons/lu';
import AnnouncementModal from './AnnouncementModal';

export default function AnnouncementButton() {
  const t = useTranslations('notifications.announcement');
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 px-4 py-3 cursor-pointer border-2 border-transparent font-semibold uppercase text-sm tracking-wide transition-all duration-150 hover:border-(--color-text) hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_rgba(0,0,0,0.15)]"
      >
        <LuMegaphone size={20} strokeWidth={2} />
        <span>{t('sidebarButton')}</span>
      </button>
      {open && <AnnouncementModal onClose={() => setOpen(false)} />}
    </>
  );
}