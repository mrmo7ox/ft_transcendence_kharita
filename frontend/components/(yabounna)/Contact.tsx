'use client';

import { useTranslations } from 'next-intl';

export default function Contact() {
  const t = useTranslations('home.contact');

  return (
    <section id="contact" className="border-t-4 border-(--color-text)">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-start px-6 py-24">
        <div>
          <p className="inline-block border-2 border-(--color-text) bg-(--color-accent-soft) px-4 py-1 mb-6 text-xs font-bold uppercase tracking-wide shadow-[4px_4px_0_0_var(--color-text)]">
            {t('badge')}
          </p>
          <h2 className="text-4xl sm:text-5xl font-black uppercase leading-tight mb-6">
            {t('titleLine1')}
            <br />
            {t('titleLine2')}
          </h2>
          <div className="border-2 border-(--color-text) bg-(--color-accent-soft)/10 p-6 shadow-[4px_4px_0_0_var(--color-text)]">
            <p className="text-base">{t('description')}</p>
          </div>
        </div>
        <div></div>

      </div>
    </section>
  );
}