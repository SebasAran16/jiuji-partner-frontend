import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth(async (req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const isLoggedIn = !!session?.user?.email;
  const isVerified = (session?.user as any)?.isVerified === true;
  const onboardingComplete = (session?.user as any)?.onboardingComplete === true;
  const role = (session?.user as any)?.role;

  // Allow public routes
  if (pathname.startsWith('/auth/')) {
    return NextResponse.next();
  }

  // Admin routes — require login + admin role
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL('/auth/login', req.url));
    }
    if (role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
    return NextResponse.next();
  }

  // Protected dashboard/onboarding routes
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

    // Admins go to admin dashboard, never user dashboard
    if (role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin/dashboard', req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/dashboard', '/dashboard/:path*', '/auth/onboarding', '/admin', '/admin/:path*'],
};
