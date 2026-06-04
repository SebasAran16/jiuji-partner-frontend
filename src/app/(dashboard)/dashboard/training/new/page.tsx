'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectContent, SelectItem } from '@/components/ui/select';

interface Movement {
  id: string;
  name: string;
}

interface MovementEntry {
  movementId: string;
  timeSpentMinutes: number;
  notes: string;
}

export default function NewTrainingPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [saving, setSaving] = useState(false);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [movementsLoading, setMovementsLoading] = useState(true);

  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    durationMinutes: '60',
    intensityFeeling: '5',
    notes: '',
  });

  const [selectedMovements, setSelectedMovements] = useState<MovementEntry[]>([]);
  const [addMovementId, setAddMovementId] = useState('');
  const [addMovementTime, setAddMovementTime] = useState('10');
  const [addMovementNotes, setAddMovementNotes] = useState('');

  useEffect(() => {
    async function fetchMovements() {
      setMovementsLoading(true);
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${baseUrl}/movements`);
        if (res.ok) {
          const data = await res.json();
          setMovements(data);
        } else {
          console.error('Failed to fetch movements:', res.status, res.statusText);
        }
      } catch (err) {
        console.error('Failed to fetch movements:', err);
      } finally {
        setMovementsLoading(false);
      }
    }
    if (status === 'authenticated') fetchMovements();
  }, [status]);

  function handleAddMovement() {
    if (!addMovementId) return;
    const movement = movements.find((m) => m.id === addMovementId);
    if (!movement) return;
    setSelectedMovements((prev) => [
      ...prev,
      {
        movementId: addMovementId,
        timeSpentMinutes: parseInt(addMovementTime) || 10,
        notes: addMovementNotes,
      },
    ]);
    setAddMovementId('');
    setAddMovementTime('10');
    setAddMovementNotes('');
  }

  function handleRemoveMovement(index: number) {
    setSelectedMovements((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const body: Record<string, any> = {
        date: new Date(form.date).toISOString(),
        durationMinutes: parseInt(form.durationMinutes) || 60,
        intensityFeeling: parseInt(form.intensityFeeling) || 5,
        notes: form.notes || null,
      };

      if (selectedMovements.length > 0) {
        body.movements = selectedMovements;
      }

      const res = await fetch(`${baseUrl}/training-sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${(session as any)?.accessToken}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to create training');
      }

      toast.success('Training session logged!');
      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-100">Log New Training</h1>
        <p className="mt-1 text-gray-400">Record your training session details.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="border-gray-800 bg-gray-900">
          <CardHeader>
            <CardTitle className="text-lg text-gray-100">Session Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="date" className="text-gray-300">Date</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                className="bg-gray-800 border-gray-700 text-gray-100"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="duration" className="text-gray-300">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  min={1}
                  max={600}
                  value={form.durationMinutes}
                  onChange={(e) => setForm((p) => ({ ...p, durationMinutes: e.target.value }))}
                  className="bg-gray-800 border-gray-700 text-gray-100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="intensity" className="text-gray-300">Intensity (1-10)</Label>
                <Input
                  id="intensity"
                  type="number"
                  min={1}
                  max={10}
                  value={form.intensityFeeling}
                  onChange={(e) => setForm((p) => ({ ...p, intensityFeeling: e.target.value }))}
                  className="bg-gray-800 border-gray-700 text-gray-100"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes" className="text-gray-300">Notes</Label>
              <textarea
                id="notes"
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="How did the session go?"
                rows={3}
                className="w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-800 bg-gray-900">
          <CardHeader>
            <CardTitle className="text-lg text-gray-100">Movements Practiced</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedMovements.length > 0 && (
              <div className="space-y-2">
                {selectedMovements.map((entry, i) => {
                  const movement = movements.find((m) => m.id === entry.movementId);
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-md bg-gray-800 px-3 py-2"
                    >
                      <div>
                        <p className="text-sm text-gray-100">
                          {movement?.name || 'Unknown'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {entry.timeSpentMinutes} min{entry.notes ? ` - ${entry.notes}` : ''}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveMovement(i)}
                        className="text-red-400 hover:text-red-300 hover:bg-gray-700"
                      >
                        Remove
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="col-span-1 space-y-1">
                <Label className="text-xs text-gray-400">Movement</Label>
                <Select value={addMovementId} onValueChange={(v) => v && setAddMovementId(v)}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-gray-100 text-sm">
                    <span className="flex flex-1 text-left">
                      {movementsLoading
                        ? 'Loading...'
                        : addMovementId
                          ? movements.find((m) => m.id === addMovementId)?.name || 'Select'
                          : 'Select'}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {movements.length === 0 && !movementsLoading && (
                      <div className="px-2 py-4 text-center text-sm text-gray-500">
                        No movements available
                      </div>
                    )}
                    {movements.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-gray-400">Minutes</Label>
                <Input
                  type="number"
                  min={1}
                  value={addMovementTime}
                  onChange={(e) => setAddMovementTime(e.target.value)}
                  className="bg-gray-800 border-gray-700 text-gray-100 text-sm"
                />
              </div>
              <div className="flex items-end">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAddMovement}
                  disabled={!addMovementId}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm"
                >
                  Add
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="border-gray-700 text-gray-300 hover:bg-gray-800"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saving}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8"
          >
            {saving ? 'Saving...' : 'Save Session'}
          </Button>
        </div>
      </form>
    </div>
  );
}
