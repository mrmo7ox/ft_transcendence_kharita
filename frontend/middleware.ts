import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function hasValidRefreshToken(request: NextRequest): boolean {
  return request.cookies.has('refresh_token');
}

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  const locale = searchParams.get('locale');
  if (locale && ['en', 'fr', 'ar'].includes(locale)) {
    const newUrl = request.nextUrl.clone();
    newUrl.searchParams.delete('locale');
    
    const response = NextResponse.redirect(newUrl);
    response.cookies.set('locale', locale, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  }

  const isProtectedRoute = pathname.startsWith('/profile');
  const isAuthRoute = pathname === '/login' || pathname === '/register' || pathname === '/forgot-password';
  
  const hasRefreshToken = hasValidRefreshToken(request);

  if (isProtectedRoute && !hasRefreshToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (isAuthRoute && hasRefreshToken) {
    return NextResponse.redirect(new URL('/profile', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.svg|.*\\.png|.*\\.jpg|.*\\.webp).*)',
  ],
};