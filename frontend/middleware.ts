import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const locale = searchParams.get('locale');

  if (locale && ['en', 'fr', 'ar'].includes(locale)) {
    const newUrl = request.nextUrl.clone();
    newUrl.searchParams.delete('locale');
    
    const response = NextResponse.redirect(newUrl);
    response.cookies.set('locale', locale, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.svg).*)'],
};