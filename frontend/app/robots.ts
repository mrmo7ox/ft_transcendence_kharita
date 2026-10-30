import { MetadataRoute } from 'next';

const base = process.env.NEXT_PUBLIC_FRONTEND_URL!;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/profile',
          '/dashboard',
          '/admin',
          '/api/',
          '/reset-password',
          '/verify-2fa',
          '/force-change-password',
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}