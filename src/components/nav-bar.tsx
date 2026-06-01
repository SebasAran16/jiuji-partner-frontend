'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

export function NavBar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/dashboard/movements', label: 'Movements' },
    { href: '/dashboard/profile', label: 'Profile' },
  ];

  const initials = session?.user?.email?.charAt(0).toUpperCase() || 'U';

  return (
    <nav className="border-b border-gray-800 bg-[#0d1117]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2">
            <img src="/logo-icon.svg" alt="" className="h-7 w-7" />
            <span className="text-lg font-bold text-gray-100">JiuJi</span>
            <span className="text-lg font-semibold text-emerald-500">Partner</span>
          </Link>
          <div className="hidden items-center gap-6 sm:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? 'text-emerald-500'
                    : 'text-gray-400 hover:text-gray-100'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-9 w-9 items-center justify-center rounded-full border-0 bg-transparent cursor-pointer">
            <Avatar className="h-9 w-9">
              {session?.user?.avatarUrl ? (
                <AvatarImage src={session.user.avatarUrl} alt="" />
              ) : null}
              <AvatarFallback className="bg-gray-800 text-gray-300">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48 border-gray-800 bg-gray-900" align="end">
            <div className="px-2 py-1.5">
              <p className="text-sm text-gray-400">{session?.user?.email}</p>
            </div>
            <DropdownMenuSeparator className="bg-gray-800" />
            <DropdownMenuItem className="text-gray-300 focus:bg-gray-800 focus:text-gray-100">
              <Link href="/dashboard/profile">Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-gray-800" />
            <DropdownMenuItem
              className="text-red-400 focus:bg-gray-800 focus:text-red-400"
              onClick={() => signOut({ callbackUrl: '/' })}
            >
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
