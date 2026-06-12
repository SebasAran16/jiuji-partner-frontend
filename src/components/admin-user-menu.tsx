'use client';

import { signOut, useSession } from 'next-auth/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

export function AdminUserMenu() {
  const { data: session } = useSession();

  const initials = session?.user?.email?.charAt(0).toUpperCase() || 'U';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-9 w-9 items-center justify-center rounded-full border-0 bg-transparent cursor-pointer ml-auto">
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
        <DropdownMenuItem
          className="text-red-400 focus:bg-gray-800 focus:text-red-400"
          onClick={() => signOut({ callbackUrl: '/' })}
        >
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
