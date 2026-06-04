'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'verified' | 'error' | 'idle'>(
    token ? 'loading' : 'idle'
  );
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) return;

    async function verify() {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${baseUrl}/auth/verify-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || 'Verification failed');
        }

        setStatus('verified');
        setMessage('Your email has been verified!');
      } catch (err: any) {
        setStatus('error');
        setMessage(err.message || 'Verification failed. The link may have expired.');
      }
    }

    verify();
  }, [token]);

  return (
    <Card className="w-full max-w-md bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-2xl text-gray-100">Email Verification</CardTitle>
        <CardDescription className="text-gray-400">
          {status === 'loading' && 'Verifying your email...'}
          {status === 'verified' && 'Success!'}
          {status === 'error' && 'Something went wrong'}
          {status === 'idle' && 'No verification token found'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {status === 'loading' && (
          <p className="text-gray-300">Please wait while we verify your email address...</p>
        )}
        {status === 'verified' && (
          <>
            <p className="text-emerald-400">{message}</p>
            <p className="text-gray-400 text-sm">
              You can now sign in to your account and complete your profile setup.
            </p>
            <Button
              onClick={() => router.push('/auth/login')}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Sign In
            </Button>
          </>
        )}
        {status === 'error' && (
          <>
            <p className="text-red-400">{message}</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                onClick={() => router.push('/auth/login')}
                variant="outline"
                className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                Go to Login
              </Button>
              <Button
                onClick={() => router.push('/auth/register')}
                variant="outline"
                className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                Register Again
              </Button>
            </div>
          </>
        )}
        {status === 'idle' && (
          <>
            <p className="text-gray-300">
              If you&apos;ve already registered, check your email for a verification link.
            </p>
            <Button
              onClick={() => router.push('/auth/login')}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Go to Login
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d1117] px-4">
      <Suspense fallback={
        <Card className="w-full max-w-md bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-2xl text-gray-100">Email Verification</CardTitle>
            <CardDescription className="text-gray-400">Loading...</CardDescription>
          </CardHeader>
        </Card>
      }>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
