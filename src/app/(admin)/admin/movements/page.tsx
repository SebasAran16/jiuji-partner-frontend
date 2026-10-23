'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Movement {
  id: string;
  name: string;
  slug: string;
  category: string;
  type: string;
  minBelt: string;
  gi: boolean;
  description: string | null;
}

const beltBadge: Record<string, string> = {
  WHITE: 'bg-gray-200 text-gray-900',
  BLUE: 'bg-blue-900 text-blue-300',
  PURPLE: 'bg-purple-900 text-purple-300',
  BROWN: 'bg-amber-900 text-amber-300',
  BLACK: 'bg-gray-950 text-gray-200 border border-gray-700',
};

export default function AdminMovementsPage() {
  const { data: session } = useSession();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMovements() {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${baseUrl}/movements`, {
        headers: session?.accessToken
          ? { Authorization: `Bearer ${session.accessToken}` }
          : undefined,
      });
      if (res.ok) {
        setMovements(await res.json());
      }
      setLoading(false);
    }
    fetchMovements();
  }, [session]);

  if (loading) {
    return <p className="text-gray-400">Loading movements...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Movements</h1>
          <p className="mt-1 text-gray-400">
            The technique catalog. AI-proposed additions wait in review.
          </p>
        </div>
        <Link href="/admin/movements/suggestions">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
            Review Suggestions
          </Button>
        </Link>
      </div>

      {movements.length === 0 ? (
        <p className="text-gray-500">No movements in the catalog yet.</p>
      ) : (
        <div className="space-y-2">
          {movements.map((m) => (
            <div
              key={m.id}
              className="rounded-lg border border-gray-800 bg-gray-900 px-4 py-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-100">
                    {m.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {m.category} · {m.type} · {m.gi ? 'Gi' : 'No-Gi'}
                  </p>
                </div>
                <Badge className={beltBadge[m.minBelt] || 'bg-gray-800 text-gray-400'}>
                  {m.minBelt}
                </Badge>
              </div>
              {m.description && (
                <p className="mt-2 line-clamp-2 text-xs text-gray-400">
                  {m.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
