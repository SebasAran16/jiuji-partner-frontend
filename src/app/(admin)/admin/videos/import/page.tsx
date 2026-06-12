'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Tab = 'manual' | 'drive';

interface DriveFileInfo {
  id: string;
  name: string;
  mimeType: string;
  size: number | null;
  webViewLink: string;
  downloadUrl: string;
}

interface PreviewResult {
  totalVideos: number;
  totalSize: number;
  videos: DriveFileInfo[];
}

export default function ImportVideosPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [tab, setTab] = useState<Tab>('manual');

  // manual state
  const [loading, setLoading] = useState(false);
  const [videoEntries, setVideoEntries] = useState([{ title: '', url: '' }]);

  // drive state
  const [folderUrl, setFolderUrl] = useState('');
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());

  const remaining = preview?.videos.filter((v) => !removedIds.has(v.id)) ?? [];

  const handleRemoveVideo = useCallback((id: string) => {
    setRemovedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  function addEntry() {
    setVideoEntries([...videoEntries, { title: '', url: '' }]);
  }

  function removeEntry(index: number) {
    if (videoEntries.length <= 1) return;
    setVideoEntries(videoEntries.filter((_, i) => i !== index));
  }

  function updateEntry(index: number, field: 'title' | 'url', value: string) {
    const updated = [...videoEntries];
    updated[index] = { ...updated[index], [field]: value };
    setVideoEntries(updated);
  }

  async function handleManualSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const valid = videoEntries.filter((v) => v.title && v.url);
    if (valid.length === 0) {
      toast.error('Add at least one video with title and URL');
      setLoading(false);
      return;
    }

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${baseUrl}/videos/import`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({ videos: valid }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Import failed');
      }

      const result = await res.json();
      toast.success(`Import queued — ${result.queued} videos will be processed`);
      router.push('/admin/videos');
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function handlePreview() {
    if (!folderUrl.trim()) {
      toast.error('Enter a Google Drive folder URL');
      return;
    }

    setPreviewLoading(true);
    setPreview(null);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${baseUrl}/videos/import/drive/preview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({ folderUrl: folderUrl.trim() }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Preview failed');
      }

      const data: PreviewResult = await res.json();
      setPreview(data);
      toast.success(`Found ${data.totalVideos} videos`);
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleConfirm() {
    if (!preview) return;

    setConfirmLoading(true);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${baseUrl}/videos/import/drive/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({
          folderUrl: folderUrl.trim(),
          videoIds: remaining.map((v) => v.id),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Import failed');
      }

      const result = await res.json();
      toast.success(`Import queued — ${result.queued} videos will be processed`);
      router.push('/admin/videos');
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setConfirmLoading(false);
    }
  }

  function formatSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
  }

  const tabCls = (t: Tab) =>
    `px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
      tab === t
        ? 'border-emerald-500 text-emerald-400'
        : 'border-transparent text-gray-500 hover:text-gray-300'
    }`;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-100">Import Videos</h1>
        <p className="mt-1 text-gray-400">Bulk-import multiple videos at once.</p>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-6 border-b border-gray-800">
        <button type="button" className={tabCls('manual')} onClick={() => setTab('manual')}>
          Manual
        </button>
        <button type="button" className={tabCls('drive')} onClick={() => setTab('drive')}>
          Google Drive
        </button>
      </div>

      {tab === 'manual' && (
        <Card className="border-gray-800 bg-gray-900">
          <CardContent className="pt-6">
            <form onSubmit={handleManualSubmit} className="space-y-4">
              {videoEntries.map((entry, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="flex-1 space-y-1">
                    <input
                      name={`title-${i}`}
                      placeholder="Title"
                      value={entry.title}
                      onChange={(e) => updateEntry(i, 'title', e.target.value)}
                      className="w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 placeholder-gray-500"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <input
                      name={`url-${i}`}
                      placeholder="URL"
                      value={entry.url}
                      onChange={(e) => updateEntry(i, 'url', e.target.value)}
                      className="w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 placeholder-gray-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEntry(i)}
                    className="mt-1 text-sm text-red-400 hover:text-red-300 disabled:opacity-30"
                    disabled={videoEntries.length <= 1}
                  >
                    Remove
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={addEntry}
                className="text-sm text-emerald-500 hover:text-emerald-400"
              >
                + Add another video
              </button>

              <div className="flex gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {loading ? 'Importing...' : `Import ${videoEntries.filter((v) => v.title && v.url).length} videos`}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/admin/videos')}
                  className="border-gray-700 text-gray-300"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === 'drive' && (
        <div className="space-y-4">
          <Card className="border-gray-800 bg-gray-900">
            <CardHeader>
              <CardTitle className="text-lg text-gray-100">Google Drive Folder</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                placeholder="https://drive.google.com/drive/folders/..."
                value={folderUrl}
                onChange={(e) => setFolderUrl(e.target.value)}
                className="w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 placeholder-gray-500"
              />
              <Button
                type="button"
                onClick={handlePreview}
                disabled={previewLoading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {previewLoading ? 'Scanning...' : 'Preview'}
              </Button>
            </CardContent>
          </Card>

          {preview && (
            <Card className="border-gray-800 bg-gray-900">
              <CardContent className="pt-6">
                <p className="mb-4 text-gray-100">
                  {remaining.length > 0 ? (
                    <>
                      Import <span className="font-semibold text-emerald-400">{remaining.length}</span>
                      {remaining.length < preview.totalVideos && (
                        <span className="text-gray-500"> (removed {preview.totalVideos - remaining.length})</span>
                      )}
                      {' — '}
                      <span className="text-gray-400">
                        {formatSize(remaining.reduce((acc, v) => acc + (v.size || 0), 0))}
                      </span>
                    </>
                  ) : (
                    <span className="text-red-400">No videos selected — add a folder with video files.</span>
                  )}
                </p>

                <div className="mb-4 max-h-64 space-y-1 overflow-y-auto">
                  {preview.videos.map((v) => {
                    const isRemoved = removedIds.has(v.id);
                    return (
                      <div
                        key={v.id}
                        className={`flex items-center justify-between rounded px-3 py-1.5 text-sm ${
                          isRemoved ? 'opacity-50' : ''
                        } bg-gray-800`}
                      >
                        <span className={`truncate ${isRemoved ? 'text-gray-600 line-through' : 'text-gray-200'}`}>
                          {v.name}
                        </span>
                        <div className="ml-2 flex shrink-0 items-center gap-2">
                          <span className="text-gray-500">{v.size ? formatSize(v.size) : '—'}</span>
                          {!isRemoved && (
                            <button
                              type="button"
                              onClick={() => handleRemoveVideo(v.id)}
                              className="text-gray-600 hover:text-red-400 transition-colors"
                              title="Remove from import"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    onClick={handleConfirm}
                    disabled={confirmLoading || remaining.length === 0}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {confirmLoading
                      ? 'Importing...'
                      : `Import ${remaining.length} video${remaining.length !== 1 ? 's' : ''}`}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => { setPreview(null); setFolderUrl(''); setRemovedIds(new Set()); }}
                    className="border-gray-700 text-gray-300"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
