'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface Suggestion {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  type: string | null;
  gi: boolean | null;
  confidence: number | null;
  videoId: string | null;
  timestampStart: number | null;
  timestampEnd: number | null;
  status: string;
  createdAt: string;
}

interface SimilarMovement {
  movementId: string;
  name: string;
  description: string | null;
  score: number;
}

const BELTS = ['WHITE', 'BLUE', 'PURPLE', 'BROWN', 'BLACK'];

const baseUrl = () =>
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function formatTime(seconds: number | null): string {
  if (seconds == null) return '—';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function SuggestionReviewCard({
  suggestion,
  token,
  onReviewed,
}: {
  suggestion: Suggestion;
  token: string;
  onReviewed: () => void;
}) {
  const isPending = suggestion.status === 'PENDING';

  // Editable fields — admin can correct the AI's proposal before approving
  const [name, setName] = useState(suggestion.name);
  const [description, setDescription] = useState(suggestion.description ?? '');
  const [category, setCategory] = useState(suggestion.category ?? '');
  const [type, setType] = useState(suggestion.type ?? '');
  const [minBelt, setMinBelt] = useState('WHITE');
  const [gi, setGi] = useState(suggestion.gi ?? true);

  const [submitting, setSubmitting] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  const [similar, setSimilar] = useState<SimilarMovement[] | null>(null);
  const [loadingSimilar, setLoadingSimilar] = useState(false);

  async function loadSimilar() {
    if (similar || loadingSimilar) return;
    setLoadingSimilar(true);
    try {
      const params = new URLSearchParams({ name });
      if (description) params.set('description', description);
      const res = await fetch(
        `${baseUrl()}/movements/similar?${params.toString()}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (res.ok) {
        setSimilar(await res.json());
      } else {
        setSimilar([]);
      }
    } catch {
      setSimilar([]);
    } finally {
      setLoadingSimilar(false);
    }
  }

  async function handleApprove() {
    if (!category.trim() || !type.trim()) {
      toast.error('Category and type are required to approve.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(
        `${baseUrl()}/movement-suggestions/${suggestion.id}/approve`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: name.trim() || undefined,
            description: description.trim() || undefined,
            category: category.trim(),
            type: type.trim(),
            minBelt,
            gi,
          }),
        },
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to approve suggestion');
      }
      toast.success(`Added "${name.trim() || suggestion.name}" to the catalog`);
      onReviewed();
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDecline() {
    setSubmitting(true);
    try {
      const res = await fetch(
        `${baseUrl()}/movement-suggestions/${suggestion.id}/decline`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to decline suggestion');
      }
      toast.success('Declined — it will not be suggested again');
      onReviewed();
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  const confidencePct =
    suggestion.confidence != null
      ? `${Math.round(suggestion.confidence * 100)}%`
      : null;

  const inputClass = 'bg-gray-800 border-gray-700 text-gray-100';

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-4 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-semibold text-gray-100">
            {suggestion.name}
          </p>
          <p className="text-xs text-gray-500">
            Evidence {formatTime(suggestion.timestampStart)}–
            {formatTime(suggestion.timestampEnd)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {confidencePct && (
            <Badge className="bg-gray-800 text-gray-300">
              AI {confidencePct}
            </Badge>
          )}
          {!isPending && (
            <Badge
              className={
                suggestion.status === 'APPROVED'
                  ? 'bg-emerald-900 text-emerald-300'
                  : 'bg-red-900 text-red-300'
              }
            >
              {suggestion.status}
            </Badge>
          )}
        </div>
      </div>

      {/* Evidence video, seeked to where the AI saw the technique */}
      {suggestion.videoId && (
        <div>
          {showVideo ? (
            <video
              controls
              autoPlay
              className="w-full rounded-lg border border-gray-800 bg-black"
              src={`${baseUrl()}/videos/${suggestion.videoId}/stream?token=${token}`}
              onLoadedMetadata={(e) => {
                if (suggestion.timestampStart != null) {
                  e.currentTarget.currentTime = suggestion.timestampStart;
                }
              }}
            />
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowVideo(true)}
              className="border-gray-700 text-gray-300"
            >
              ▶ Watch evidence ({formatTime(suggestion.timestampStart)})
            </Button>
          )}
        </div>
      )}

      {isPending ? (
        <div className="space-y-4">
          {/* Similar catalog movements — context so the admin spots near-duplicates */}
          <div>
            {similar === null ? (
              <Button
                variant="outline"
                size="sm"
                onClick={loadSimilar}
                disabled={loadingSimilar}
                className="border-gray-700 text-gray-300"
              >
                {loadingSimilar ? 'Checking…' : 'Show similar movements'}
              </Button>
            ) : similar.length === 0 ? (
              <p className="text-xs text-gray-500">
                No similar movements in the catalog.
              </p>
            ) : (
              <div className="rounded-md border border-gray-800 bg-gray-950 p-3">
                <p className="mb-2 text-xs font-medium text-gray-400">
                  Similar in catalog
                </p>
                <ul className="space-y-1">
                  {similar.map((s) => (
                    <li
                      key={s.movementId}
                      className="flex items-center justify-between text-xs text-gray-300"
                    >
                      <span className="truncate">{s.name}</span>
                      <span className="shrink-0 text-gray-500">
                        {Math.round(s.score * 100)}% match
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Editable proposal */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor={`name-${suggestion.id}`} className="text-gray-300">
                Name
              </Label>
              <Input
                id={`name-${suggestion.id}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label
                htmlFor={`desc-${suggestion.id}`}
                className="text-gray-300"
              >
                Description
              </Label>
              <textarea
                id={`desc-${suggestion.id}`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="flex w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor={`cat-${suggestion.id}`}
                className="text-gray-300"
              >
                Category *
              </Label>
              <Input
                id={`cat-${suggestion.id}`}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. submission"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor={`type-${suggestion.id}`}
                className="text-gray-300"
              >
                Type *
              </Label>
              <Input
                id={`type-${suggestion.id}`}
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder="e.g. joint-lock"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor={`belt-${suggestion.id}`}
                className="text-gray-300"
              >
                Minimum belt
              </Label>
              <select
                id={`belt-${suggestion.id}`}
                value={minBelt}
                onChange={(e) => setMinBelt(e.target.value)}
                className="flex h-9 w-full rounded-md border border-gray-700 bg-gray-800 px-3 text-sm text-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                {BELTS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 pt-7">
              <input
                id={`gi-${suggestion.id}`}
                type="checkbox"
                checked={gi}
                onChange={(e) => setGi(e.target.checked)}
                className="h-4 w-4 rounded border-gray-700 bg-gray-800 accent-emerald-600"
              />
              <Label htmlFor={`gi-${suggestion.id}`} className="text-gray-300">
                Gi technique
              </Label>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleApprove}
              disabled={submitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {submitting ? 'Working…' : 'Approve'}
            </Button>
            <Button
              variant="outline"
              onClick={handleDecline}
              disabled={submitting}
              className="border-red-900 text-red-300 hover:bg-red-950"
            >
              Decline
            </Button>
          </div>
        </div>
      ) : (
        suggestion.description && (
          <p className="text-sm text-gray-400">{suggestion.description}</p>
        )
      )}
    </div>
  );
}
