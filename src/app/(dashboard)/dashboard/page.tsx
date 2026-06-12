import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RecentTrainings } from '@/components/recent-trainings';

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/login');
  }

  const email = session.user.email || '';
  const role = (session?.user as any)?.role;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-100">
          Welcome back, {email.split('@')[0]}
        </h1>
        <p className="mt-1 text-gray-400">Track your jiu-jitsu journey.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <Card className="border-gray-800 bg-gray-900">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-400">Movements Learned</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-100">0</p>
          </CardContent>
        </Card>
        <Card className="border-gray-800 bg-gray-900">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-400">Hours Trained</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-100">0</p>
          </CardContent>
        </Card>
        <Card className="border-gray-800 bg-gray-900">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-400">Weekly Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-100">0 days</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4">
        <Link href="/dashboard/movements">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
            Browse movements
          </Button>
        </Link>
        <Link href="/dashboard/training/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
            Log New Training
          </Button>
        </Link>
      </div>

      {role === 'ADMIN' && (
        <Card className="border-emerald-800/50 bg-gray-900">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-emerald-400">Admin Panel</CardTitle>
            <CardDescription className="text-gray-500">Manage the video library</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/admin/dashboard">
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Go to Admin Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <Suspense fallback={null}>
        <RecentTrainings />
      </Suspense>
    </div>
  );
}
