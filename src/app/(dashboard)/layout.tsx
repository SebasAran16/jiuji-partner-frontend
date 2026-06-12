import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { NavBar } from '@/components/nav-bar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/login');
  }

  if ((session?.user as any)?.role === 'ADMIN') {
    redirect('/admin/dashboard');
  }

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <NavBar />
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}
