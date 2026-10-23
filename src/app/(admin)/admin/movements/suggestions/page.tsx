'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  SuggestionReviewCard,
  type Suggestion,
} from '@/components/suggestion-review-card';

const STATUSES = ['PENDING', 'APPROVED', 'DECLINED'] as const;
type Status = (typeof STATUSES)[number];

const PER_PAGE = 10;

export default function MovementSuggestionsPage() {
  const { data: session } = useSession();
  const token = session?.accessToken as string | undefined;

  const [status, setStatus] = useState<Status>('PENDING');
  const [page, setPage] = useState(1);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchSuggestions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const res = await fetch(
      `${baseUrl}/movement-suggestions?status=${status}&page=${page}&perPage=${PER_PAGE}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (res.ok) {
      const data = await res.json();
      setSuggestions(data.data || []);
      setTotalPages(data.totalPages || 1);
    }
    setLoading(false);
  }, [token, status, page]);

  useEffect(() => {
    fetchSuggestions();
  }, [fetchSuggestions]);

  // After a review the current page may shrink; step back if it emptied out
  function handleReviewed() {
    if (suggestions.length === 1 && page > 1) {
      setPage((p) => p - 1);
    } else {
      fetchSuggestions();
    }
  }

  function selectStatus(next: Status) {
    setStatus(next);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">
            Movement Suggestions
          </h1>
          <p className="mt-1 text-gray-400">
            Techniques the AI found that aren&apos;t in the catalog yet. Approve
            to add them; decline to skip them for good.
          </p>
        </div>
        <Link href="/admin/movements">
          <Button
            variant="outline"
            className="border-gray-700 text-gray-300"
          >
            ← Movements
          </Button>
        </Link>
      </div>

      <div className="flex gap-2">
        {STATUSES.map((s) => (
          <Button
            key={s}
            size="sm"
            variant={status === s ? 'default' : 'outline'}
            onClick={() => selectStatus(s)}
            className={
              status === s
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'border-gray-700 text-gray-300'
            }
          >
            {s.charAt(0) + s.slice(1).toLowerCase()}
          </Button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-400">Loading suggestions...</p>
      ) : suggestions.length === 0 ? (
        <p className="text-gray-500">
          No {status.toLowerCase()} suggestions.
        </p>
      ) : (
        <div className="space-y-4">
          {suggestions.map((s) => (
            <SuggestionReviewCard
              key={s.id}
              suggestion={s}
              token={token as string}
              onReviewed={handleReviewed}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="border-gray-700 text-gray-300"
          >
            Previous
          </Button>
          <span className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="border-gray-700 text-gray-300"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
