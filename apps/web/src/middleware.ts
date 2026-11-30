import { NextRequest, NextResponse } from 'next/server';

/**
 * Sends signed-out visitors to the login page before a protected page renders. This is a UX
 * shortcut only: every API route verifies the session and role itself.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith('/admin/login') || request.cookies.has('session_token')) {
    return NextResponse.next();
  }

  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  const loginUrl = new URL(isAdmin ? '/admin/login' : '/login', request.url);
  if (!isAdmin) loginUrl.searchParams.set('next', `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    '/account/:path*',
    '/admin/:path*',
    '/owner/:path*',
    '/partner/:path*',
    '/technician/:path*',
    '/applications/:path*',
  ],
};
