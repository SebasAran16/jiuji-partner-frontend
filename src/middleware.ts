import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth(async (req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const isLoggedIn = !!session?.user?.email;
  const isVerified = (session?.user as any)?.isVerified === true;
  const onboardingComplete = (session?.user as any)?.onboardingComplete === true;

  // Allow auth pages (login, register, verify-email) without auth
  if (pathname.startsWith('/auth/')) {
    return NextResponse.next();
  }

  // Protected routes
    if (pathname === '/dashboard' || pathname.startsWith('/dashboard/') || pathname === '/auth/onboarding') {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL('/auth/login', req.url));
    }

    if (!isVerified) {
      return NextResponse.redirect(new URL('/auth/verify-email', req.url));
    }

    if (!onboardingComplete && pathname !== '/auth/onboarding') {
      return NextResponse.redirect(new URL('/auth/onboarding', req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/dashboard', '/dashboard/:path*', '/auth/onboarding'],
};
