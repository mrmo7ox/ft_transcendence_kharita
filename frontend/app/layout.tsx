import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { Inter } from "next/font/google";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'metadata' });

  const baseUrl = 'https://kharita.ma';
  const alternates = {
    canonical: baseUrl,
    languages: {
      en: `${baseUrl}?locale=en`,
      fr: `${baseUrl}?locale=fr`,
      ar: `${baseUrl}?locale=ar`,
    },
  };

  return {
    title: t('title'),
    description: t('description'),
    alternates,
    keywords: t('keywords')?.split(',') || [],
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: baseUrl,
      siteName: 'Kharita',
      locale,
      type: 'website',
    },
  };
}

export default async function RootLayout({ children }) {
  const locale = await getLocale();
  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir} className={`${inter.variable} h-full antialiased`}>
      <body className={`${inter.className} min-h-full flex flex-col`}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Navbar />
          <div className="flex-1 content-center">{children}</div>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
