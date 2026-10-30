import Link from 'next/link';
import { useTranslations } from 'next-intl';
import Logo from './logo';
import ReportLink from '@/components/(zguellou)/ReportLink';

export default function Footer() {
  const t = useTranslations('footer');
  const tLogo = useTranslations();

  const links = [
    {
      href: 'https://www.reddit.com/r/Kharita/',
      label: t('links.reddit'),
      external: true,
    },
    { href: '#support', label: t('links.supportUs'), external: false },
    { href: '/terms', label: t('links.service'), external: false },
    { href: '/privacy', label: t('links.privacy'), external: false },
  ];

  const linkClass =
    'cursor-pointer inline-block transition-all duration-150 hover:-translate-y-0.5 hover:underline hover:decoration-3 hover:underline-offset-10 active:translate-y-0.5';

  return (
    <footer className="bg-black text-(--color-light)">
      <div className="mx-auto container px-5 py-6 xl:px-8">
        {/* this is mobile layout */}
        <div className="flex flex-col items-center gap-4 xl:hidden">
          <div className="flex flex-col justify-between items-center gap-4 md:flex-row">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95"
            >
              <Logo variant="icon" className="h-8 w-8" />
              {tLogo('logo')}
            </Link>
            <div className="text-center text-sm">
              © {new Date().getFullYear()} {tLogo('logo')} - {t('phrase')}
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                {...(link.external
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
                className={linkClass}
              >
                {link.label}
              </Link>
            ))}
            <ReportLink label={t('links.report')} className={linkClass} />
          </div>
        </div>

        {/* this is desktop layout */}
        <div className="hidden xl:flex xl:flex-wrap xl:items-center xl:justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95"
          >
            <Logo variant="icon" className="h-8 w-8" />
            {tLogo('logo')}
          </Link>
          <div className="whitespace-nowrap text-center text-sm ">
            © {new Date().getFullYear()} {tLogo('logo')} - {t('phrase')}
          </div>
          <div className="flex gap-4 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                {...(link.external
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
                className={linkClass}
              >
                {link.label}
              </Link>
            ))}
            <ReportLink label={t('links.report')} className={linkClass} />
          </div>
        </div>
      </div>
    </footer>
  );
}