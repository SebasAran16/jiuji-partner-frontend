'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Video {
  id: string;
  title: string;
  url: string;
  processingStatus: string;
  competitor: string | null;
  duration: number | null;
  createdAt: string;
}

export default function AdminVideosPage() {
  const { data: session } = useSession();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function fetchVideos() {
    if (!session?.accessToken) return;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const res = await fetch(`${baseUrl}/videos?page=${page}&perPage=20`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    if (res.ok) {
      const data = await res.json();
      setVideos(data.data || []);
      setTotalPages(data.totalPages || 1);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchVideos();
  }, [session, page]);

  useEffect(() => {
    if (!session?.accessToken) return;
    const hasPending = videos.some((v) => v.processingStatus === 'PENDING' || v.processingStatus === 'PROCESSING');
    if (!hasPending) return;
    const interval = setInterval(fetchVideos, 5000);
    return () => clearInterval(interval);
  }, [session, videos]);

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-900 text-yellow-300',
      PROCESSING: 'bg-blue-900 text-blue-300',
      COMPLETED: 'bg-emerald-900 text-emerald-300',
      FAILED: 'bg-red-900 text-red-300',
    };
    return (
      <Badge className={colors[status] || 'bg-gray-800 text-gray-400'}>
        {status}
      </Badge>
    );
  };

  if (loading) {
    return <p className="text-gray-400">Loading videos...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Videos</h1>
          <p className="mt-1 text-gray-400">Manage your video library.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/videos/new">
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
              New Video
            </Button>
          </Link>
          <Link href="/admin/videos/import">
            <Button className="bg-gray-800 hover:bg-gray-700 text-gray-200">
              Import
            </Button>
          </Link>
        </div>
      </div>

      {videos.length === 0 ? (
        <p className="text-gray-500">No videos yet.</p>
      ) : (
        <div className="space-y-2">
          {videos.map((video) => (
            <div
              key={video.id}
              className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-900 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-100">{video.title}</p>
                <p className="text-xs text-gray-500">
                  {video.competitor || 'Unknown competitor'}
                  {video.duration ? ` · ${Math.floor(video.duration / 60)}m` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {statusBadge(video.processingStatus)}
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-emerald-500 hover:text-emerald-400"
                >
                  View
                </a>
              </div>
            </div>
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
