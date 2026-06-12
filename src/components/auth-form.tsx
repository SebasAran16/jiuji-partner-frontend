'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PasswordStrengthIndicator } from '@/components/password-strength-indicator';

interface AuthFormProps {
  mode: 'login' | 'register';
}

function passwordMeetsRequirements(p: string): boolean {
  return p.length >= 8 && /\d/.test(p) && /[!@#$%^&*(),.?":{}|<>_\-]/.test(p);
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailForResend, setEmailForResend] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError('');

    const email = formData.get('email') as string;
    const passwordValue = formData.get('password') as string;

    if (mode === 'register' && !passwordMeetsRequirements(passwordValue)) {
      setError('Password must be at least 8 characters with a number and a symbol');
      setLoading(false);
      return;
    }

    try {
      if (mode === 'register') {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${baseUrl}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || 'Registration failed');
        }

        const data = await res.json();

        await signIn('credentials', {
          email,
          password,
          isRegister: 'true',
          accessToken: data.accessToken,
          redirect: false,
        });

        toast.success('Account created! Check your email to verify.');
        router.push('/auth/verify-email');
        router.refresh();
      } else {
        const result = await signIn('credentials', {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          if (result.error.includes('verify your email')) {
            setEmailForResend(email);
            throw new Error('Please verify your email before logging in');
          }
          throw new Error('Invalid email or password');
        }
        toast.success('Welcome back!');
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!emailForResend) return;
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${baseUrl}/auth/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailForResend }),
      });
      if (!res.ok) throw new Error('Failed to resend');
      toast.success('Verification email resent!');
    } catch {
      toast.error('Failed to resend verification email');
    }
  }

  return (
    <Card className="w-full max-w-md bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-2xl text-gray-100">
          {mode === 'login' ? 'Welcome back' : 'Start your journey'}
        </CardTitle>
        <CardDescription className="text-gray-400">
          {mode === 'login'
            ? 'Sign in to your account'
            : 'Create an account to get started'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-300">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              className="bg-gray-800 border-gray-700 text-gray-100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-300">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-gray-800 border-gray-700 text-gray-100"
            />
            {mode === 'register' && <PasswordStrengthIndicator password={password} />}
          </div>
          {error && (
            <div className="space-y-2">
              <p className="text-sm text-red-400">{error}</p>
              {emailForResend && (
                <Button
                  type="button"
                  variant="link"
                  onClick={handleResend}
                  className="text-emerald-500 hover:text-emerald-400 p-0 h-auto text-sm"
                >
                  Resend verification email
                </Button>
              )}
            </div>
          )}
          <Button
            type="submit"
            disabled={loading || (mode === 'register' && !passwordMeetsRequirements(password))}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center">
        <p className="text-sm text-gray-400">
          {mode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <a href="/auth/register" className="text-emerald-500 hover:text-emerald-400">
                Sign up
              </a>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <a href="/auth/login" className="text-emerald-500 hover:text-emerald-400">
                Sign in
              </a>
            </>
          )}
        </p>
      </CardFooter>
    </Card>
  );
}
