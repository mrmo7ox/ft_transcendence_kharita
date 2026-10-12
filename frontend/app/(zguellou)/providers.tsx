'use client';

import { ReactNode, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NextIntlClientProvider } from 'next-intl';
import { AuthProvider } from './providers/AuthProvider';
import { SocketProvider } from './providers/SocketProvider';
import { DrawingLayer } from '@/components/(zguellou)/drawing/DrawingProvider';

interface ProvidersProps {
  children: ReactNode;
  locale: string;
  messages: Record<string, unknown>;
}

export default function Providers({ children, locale, messages }: ProvidersProps) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SocketProvider>
          <NextIntlClientProvider locale={locale} messages={messages} timeZone="Africa/Casablanca">
            <DrawingLayer />
              {children}
          </NextIntlClientProvider>
        </SocketProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}