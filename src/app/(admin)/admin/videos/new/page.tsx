'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function NewVideoPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const body = {
      title: form.get('title') as string,
      url: form.get('url') as string,
      description: (form.get('description') as string) || undefined,
      thumbnailUrl: (form.get('thumbnailUrl') as string) || undefined,
      competitor: (form.get('competitor') as string) || undefined,
      competition: (form.get('competition') as string) || undefined,
      duration: form.get('duration') ? parseInt(form.get('duration') as string) : undefined,
      tags: (form.get('tags') as string) ? (form.get('tags') as string).split(',').map(t => t.trim()) : [],
    };

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${baseUrl}/videos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to create video');
      }

      toast.success('Video created');
      router.push('/admin/videos');
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-100">New Video</h1>
        <p className="mt-1 text-gray-400">Add a single video to the library.</p>
      </div>

      <Card className="border-gray-800 bg-gray-900">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-gray-300">Title *</Label>
              <Input id="title" name="title" required className="bg-gray-800 border-gray-700 text-gray-100" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="url" className="text-gray-300">URL *</Label>
              <Input id="url" name="url" type="url" required className="bg-gray-800 border-gray-700 text-gray-100" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description" className="text-gray-300">Description</Label>
              <Input id="description" name="description" className="bg-gray-800 border-gray-700 text-gray-100" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="thumbnailUrl" className="text-gray-300">Thumbnail URL</Label>
              <Input id="thumbnailUrl" name="thumbnailUrl" className="bg-gray-800 border-gray-700 text-gray-100" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="competitor" className="text-gray-300">Competitor</Label>
              <Input id="competitor" name="competitor" className="bg-gray-800 border-gray-700 text-gray-100" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="competition" className="text-gray-300">Competition</Label>
              <Input id="competition" name="competition" className="bg-gray-800 border-gray-700 text-gray-100" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration" className="text-gray-300">Duration (seconds)</Label>
              <Input id="duration" name="duration" type="number" className="bg-gray-800 border-gray-700 text-gray-100" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tags" className="text-gray-300">Tags (comma-separated)</Label>
              <Input id="tags" name="tags" placeholder="guard, sweep, competition" className="bg-gray-800 border-gray-700 text-gray-100" />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {loading ? 'Creating...' : 'Create Video'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
