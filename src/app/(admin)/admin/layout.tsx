import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { AdminUserMenu } from '@/components/admin-user-menu';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const role = (session?.user as any)?.role;
  const token = (session as any)?.accessToken;

  if (!session?.user || role !== 'ADMIN') {
    redirect('/dashboard');
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  // In phone mode the dashboard is served from this origin (see next.config.ts).
  const queuesUrl = `${apiUrl === '/backend' ? '' : apiUrl}/admin/queues?token=${token}`;

  const adminLinks = [
    { href: '/admin/dashboard', label: 'Dashboard' },
    { href: '/admin/videos', label: 'Videos' },
    { href: '/admin/movements', label: 'Movements' },
    { href: queuesUrl, label: 'Queues', external: true },
  ];

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <nav className="border-b border-gray-800 bg-[#0d1117]">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <span className="text-base font-bold text-emerald-500">Admin</span>
          </Link>
          <div className="flex items-center gap-4">
            {adminLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="text-sm text-gray-400 hover:text-gray-100 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <AdminUserMenu />
        </div>
      </nav>
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}
