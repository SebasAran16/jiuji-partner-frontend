'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface MovementSummary {
  id: string;
  timeSpentMinutes: number;
  notes: string | null;
  movement: { id: string; name: string };
}

interface TrainingSession {
  id: string;
  date: string;
  durationMinutes: number;
  intensityFeeling: number;
  notes: string | null;
  movements: MovementSummary[];
}

interface PaginatedResponse {
  data: TrainingSession[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export function RecentTrainings() {
  const { data: session } = useSession();
  const [trainings, setTrainings] = useState<PaginatedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const perPage = 5;

  useEffect(() => {
    async function fetchTrainings() {
      setLoading(true);
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${baseUrl}/training-sessions?page=${page}&perPage=${perPage}`, {
          headers: {
            Authorization: `Bearer ${(session as any)?.accessToken}`,
          },
        });
        if (!res.ok) throw new Error('Failed to load trainings');
        const data = await res.json();
        setTrainings(data);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    }
    if (session) fetchTrainings();
  }, [session, page]);

  if (loading) {
    return (
      <Card className="border-gray-800 bg-gray-900">
        <CardHeader>
          <CardTitle className="text-lg text-gray-100">Recent Trainings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400">Loading trainings...</p>
        </CardContent>
      </Card>
    );
  }

  if (!trainings || trainings.data.length === 0) {
    return (
      <Card className="border-gray-800 bg-gray-900">
        <CardHeader>
          <CardTitle className="text-lg text-gray-100">Recent Trainings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400">No trainings logged yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-gray-800 bg-gray-900">
      <CardHeader>
        <CardTitle className="text-lg text-gray-100">Recent Trainings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {trainings.data.map((session) => (
          <div
            key={session.id}
            className="rounded-lg border border-gray-800 bg-gray-950 p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-100">
                {new Date(session.date).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
              <span className="text-xs text-gray-500">
                {session.durationMinutes} min &middot; Intensity {session.intensityFeeling}/10
              </span>
            </div>
            {session.movements.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {session.movements.map((m) => (
                  <span
                    key={m.id}
                    className="rounded-full bg-gray-800 px-2.5 py-0.5 text-xs text-gray-300"
                  >
                    {m.movement.name}
                    {m.timeSpentMinutes > 0 && ` (${m.timeSpentMinutes}m)`}
                  </span>
                ))}
              </div>
            )}
            {session.notes && (
              <p className="mt-2 text-xs text-gray-500">{session.notes}</p>
            )}
          </div>
        ))}
        {trainings.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="border-gray-700 text-gray-300 hover:bg-gray-800"
            >
              Previous
            </Button>
            <span className="text-xs text-gray-500">
              Page {trainings.page} of {trainings.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= trainings.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="border-gray-700 text-gray-300 hover:bg-gray-800"
            >
              Next
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
