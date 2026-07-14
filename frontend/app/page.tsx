import { useTranslations } from 'next-intl';

export default function Page() {
  const t = useTranslations();
  return (
    <main className="h-full bg-(--color-bg) text-(--color-text)">
      <section className="mx-auto flex max-w-7xl items-center justify-center px-6 py-24 text-center sm:px-8">
        <div>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">
            {t('homePage')}
          </h1>
        </div>
      </section>
    </main>
  );
}
