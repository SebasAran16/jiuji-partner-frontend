'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { formatLabel } from '@/lib/utils';

const beltColors: Record<string, string> = {
  WHITE: 'text-gray-300 border-gray-500',
  BLUE: 'text-blue-400 border-blue-600',
  PURPLE: 'text-purple-400 border-purple-600',
  BROWN: 'text-amber-500 border-amber-700',
  BLACK: 'text-gray-100 border-gray-400',
};

const belts = ['WHITE', 'BLUE', 'PURPLE', 'BROWN', 'BLACK'] as const;
const stripeOptions = [0, 1, 2, 3, 4];
const objectives = [
  { value: 'COMPETITION', label: 'Competition' },
  { value: 'RECREATIONAL', label: 'Recreational' },
  { value: 'SELF_DEFENSE', label: 'Self Defense' },
  { value: 'CONDITIONING', label: 'Conditioning' },
  { value: 'TECHNICAL_DEVELOPMENT', label: 'Technical Development' },
];
const intensities = [
  { value: 'LOW', label: 'Low' },
  { value: 'MODERATE', label: 'Moderate' },
  { value: 'HIGH', label: 'High' },
  { value: 'VERY_HIGH', label: 'Very High' },
];

interface Profile {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  belt: string;
  stripes: number;
  age: number | null;
  weight: number | null;
  bjjAcademy: string | null;
  timeTraining: number | null;
  trainingsPerWeek: number | null;
  objective: string | null;
  intensity: string | null;
  avatarUrl: string | null;
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    belt: 'WHITE',
    stripes: '0',
    age: '',
    weight: '',
    bjjAcademy: '',
    timeTraining: '',
    trainingsPerWeek: '',
    objective: 'RECREATIONAL',
    intensity: 'MODERATE',
    avatarUrl: '',
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${baseUrl}/users/me`, {
          headers: {
            Authorization: `Bearer ${(session as any)?.accessToken}`,
          },
        });
        if (!res.ok) throw new Error('Failed to load profile');
        const data = await res.json();
        setProfile(data);
        setForm({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          belt: data.belt || 'WHITE',
          stripes: String(data.stripes ?? 0),
          age: data.age != null ? String(data.age) : '',
          weight: data.weight != null ? String(data.weight) : '',
          bjjAcademy: data.bjjAcademy || '',
          timeTraining: data.timeTraining != null ? String(data.timeTraining) : '',
          trainingsPerWeek: data.trainingsPerWeek != null ? String(data.trainingsPerWeek) : '',
          objective: data.objective || 'RECREATIONAL',
          intensity: data.intensity || 'MODERATE',
          avatarUrl: data.avatarUrl || '',
        });
      } catch (err: any) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (session) fetchProfile();
  }, [session]);

  async function handleSave() {
    setSaving(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const body: Record<string, any> = {
        firstName: form.firstName || null,
        lastName: form.lastName || null,
        belt: form.belt,
        stripes: parseInt(form.stripes) || 0,
        avatarUrl: form.avatarUrl || null,
      };
      if (form.age) body.age = parseInt(form.age);
      if (form.weight) body.weight = parseFloat(form.weight);
      if (form.bjjAcademy) body.bjjAcademy = form.bjjAcademy;
      if (form.timeTraining) body.timeTraining = parseInt(form.timeTraining);
      if (form.trainingsPerWeek) body.trainingsPerWeek = parseInt(form.trainingsPerWeek);
      if (form.objective) body.objective = form.objective;
      if (form.intensity) body.intensity = form.intensity;

      const res = await fetch(`${baseUrl}/users/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${(session as any)?.accessToken}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to save');
      }
      const updated = await res.json();
      setProfile(updated);
      setEditing(false);
      toast.success('Profile updated');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  function updateField(field: string, value: string | null) {
    if (value === null) return;
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-gray-400">Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-gray-400">Failed to load profile.</p>
      </div>
    );
  }

  const initials = (profile.firstName?.[0] || profile.email[0]).toUpperCase();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-100">Profile</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (editing) {
              setForm({
                firstName: profile.firstName || '',
                lastName: profile.lastName || '',
                belt: profile.belt || 'WHITE',
                stripes: String(profile.stripes ?? 0),
                age: profile.age != null ? String(profile.age) : '',
                weight: profile.weight != null ? String(profile.weight) : '',
                bjjAcademy: profile.bjjAcademy || '',
                timeTraining: profile.timeTraining != null ? String(profile.timeTraining) : '',
                trainingsPerWeek: profile.trainingsPerWeek != null ? String(profile.trainingsPerWeek) : '',
                objective: profile.objective || 'RECREATIONAL',
                intensity: profile.intensity || 'MODERATE',
                avatarUrl: profile.avatarUrl || '',
              });
            }
            setEditing(!editing);
          }}
          className="border-gray-700 text-gray-300 hover:bg-gray-800"
        >
          {editing ? 'Cancel' : 'Edit'}
        </Button>
      </div>

      <Card className="border-gray-800 bg-gray-900">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <Avatar size="lg" className="h-20 w-20">
              {profile.avatarUrl ? (
                <AvatarImage src={profile.avatarUrl} alt="Profile" />
              ) : null}
              <AvatarFallback className="bg-gray-800 text-2xl text-gray-300">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="text-center sm:text-left">
              <h2 className="text-xl font-semibold text-gray-100">
                {profile.firstName || profile.lastName
                  ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim()
                  : 'Unnamed'}
              </h2>
              <p className="text-sm text-gray-400">{profile.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                <Badge
                  variant="outline"
                  className={`${beltColors[profile.belt] || 'border-gray-700 text-gray-300'}`}
                >
                  {formatLabel(profile.belt)}
                </Badge>
                <span className="text-sm text-gray-400">
                  {profile.stripes} stripe{profile.stripes !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {editing && (
        <Card className="border-gray-800 bg-gray-900">
          <CardHeader>
            <CardTitle className="text-lg text-gray-100">Profile Picture</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="avatarUrl" className="text-gray-300">Image URL</Label>
              <Input
                id="avatarUrl"
                value={form.avatarUrl}
                onChange={(e) => updateField('avatarUrl', e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="bg-gray-800 border-gray-700 text-gray-100"
              />
            </div>
            {form.avatarUrl && (
              <div className="flex items-center gap-3">
                <Avatar size="sm" className="h-12 w-12">
                  <AvatarImage src={form.avatarUrl} alt="Preview" />
                  <AvatarFallback className="bg-gray-800 text-gray-300">P</AvatarFallback>
                </Avatar>
                <span className="text-xs text-gray-500">Preview</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="border-gray-800 bg-gray-900">
        <CardHeader>
          <CardTitle className="text-lg text-gray-100">Personal Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {editing ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-gray-300">First Name</Label>
                  <Input
                    id="firstName"
                    value={form.firstName}
                    onChange={(e) => updateField('firstName', e.target.value)}
                    placeholder="John"
                    className="bg-gray-800 border-gray-700 text-gray-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-gray-300">Last Name</Label>
                  <Input
                    id="lastName"
                    value={form.lastName}
                    onChange={(e) => updateField('lastName', e.target.value)}
                    placeholder="Doe"
                    className="bg-gray-800 border-gray-700 text-gray-100"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age" className="text-gray-300">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    min={5}
                    max={120}
                    value={form.age}
                    onChange={(e) => updateField('age', e.target.value)}
                    placeholder="25"
                    className="bg-gray-800 border-gray-700 text-gray-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight" className="text-gray-300">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    min={0}
                    value={form.weight}
                    onChange={(e) => updateField('weight', e.target.value)}
                    placeholder="80"
                    className="bg-gray-800 border-gray-700 text-gray-100"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-gray-400">First Name</Label>
                  <p className="text-gray-100">{profile.firstName || '—'}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-400">Last Name</Label>
                  <p className="text-gray-100">{profile.lastName || '—'}</p>
                </div>
              </div>
              {(profile.age || profile.weight) && <Separator className="bg-gray-800" />}
              <div className="grid grid-cols-2 gap-4">
                {profile.age != null && (
                  <div>
                    <Label className="text-sm text-gray-400">Age</Label>
                    <p className="text-gray-100">{profile.age}</p>
                  </div>
                )}
                {profile.weight != null && (
                  <div>
                    <Label className="text-sm text-gray-400">Weight</Label>
                    <p className="text-gray-100">{profile.weight} kg</p>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border-gray-800 bg-gray-900">
        <CardHeader>
          <CardTitle className="text-lg text-gray-100">BJJ Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {editing ? (
            <>
              <div className="space-y-2">
                <Label className="text-gray-300">Belt</Label>
                <Select value={form.belt} onValueChange={(v) => updateField('belt', v)}>
                  <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-gray-100">
                    <span className="flex flex-1 text-left">{formatLabel(form.belt)}</span>
                  </SelectTrigger>
                  <SelectContent>
                    {belts.map((b) => (
                      <SelectItem key={b} value={b}>
                        {formatLabel(b)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-300">Stripes</Label>
                <Select value={form.stripes} onValueChange={(v) => updateField('stripes', v)}>
                  <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-gray-100">
                    <span className="flex flex-1 text-left">{form.stripes}</span>
                  </SelectTrigger>
                  <SelectContent>
                    {stripeOptions.map((s) => (
                      <SelectItem key={s} value={String(s)}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bjjAcademy" className="text-gray-300">Academy</Label>
                <Input
                  id="bjjAcademy"
                  value={form.bjjAcademy}
                  onChange={(e) => updateField('bjjAcademy', e.target.value)}
                  placeholder="Gracie Barra"
                  className="bg-gray-800 border-gray-700 text-gray-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="timeTraining" className="text-gray-300">Time Training (months)</Label>
                  <Input
                    id="timeTraining"
                    type="number"
                    min={0}
                    value={form.timeTraining}
                    onChange={(e) => updateField('timeTraining', e.target.value)}
                    placeholder="12"
                    className="bg-gray-800 border-gray-700 text-gray-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trainingsPerWeek" className="text-gray-300">Trainings/Week</Label>
                  <Input
                    id="trainingsPerWeek"
                    type="number"
                    min={1}
                    max={7}
                    value={form.trainingsPerWeek}
                    onChange={(e) => updateField('trainingsPerWeek', e.target.value)}
                    placeholder="3"
                    className="bg-gray-800 border-gray-700 text-gray-100"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-gray-400">Belt</Label>
                  <div className="mt-1">
                    <Badge
                      variant="outline"
                      className={`${beltColors[profile.belt] || 'border-gray-700 text-gray-300'}`}
                    >
                      {formatLabel(profile.belt)}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm text-gray-400">Stripes</Label>
                  <p className="text-gray-100">{profile.stripes}</p>
                </div>
              </div>
              {profile.bjjAcademy && (
                <>
                  <Separator className="bg-gray-800" />
                  <div>
                    <Label className="text-sm text-gray-400">Academy</Label>
                    <p className="text-gray-100">{profile.bjjAcademy}</p>
                  </div>
                </>
              )}
              {(profile.timeTraining != null || profile.trainingsPerWeek != null) && (
                <Separator className="bg-gray-800" />
              )}
              <div className="grid grid-cols-2 gap-4">
                {profile.timeTraining != null && (
                  <div>
                    <Label className="text-sm text-gray-400">Time Training</Label>
                    <p className="text-gray-100">{profile.timeTraining} months</p>
                  </div>
                )}
                {profile.trainingsPerWeek != null && (
                  <div>
                    <Label className="text-sm text-gray-400">Trainings/Week</Label>
                    <p className="text-gray-100">{profile.trainingsPerWeek}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border-gray-800 bg-gray-900">
        <CardHeader>
          <CardTitle className="text-lg text-gray-100">Training Goals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {editing ? (
            <>
              <div className="space-y-2">
                <Label className="text-gray-300">Objective</Label>
                <Select value={form.objective} onValueChange={(v) => updateField('objective', v)}>
                  <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-gray-100">
                    <span className="flex flex-1 text-left">{formatLabel(form.objective)}</span>
                  </SelectTrigger>
                  <SelectContent>
                    {objectives.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-300">Intensity</Label>
                <Select value={form.intensity} onValueChange={(v) => updateField('intensity', v)}>
                  <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-gray-100">
                    <span className="flex flex-1 text-left">{formatLabel(form.intensity)}</span>
                  </SelectTrigger>
                  <SelectContent>
                    {intensities.map((i) => (
                      <SelectItem key={i.value} value={i.value}>
                        {i.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-gray-400">Objective</Label>
                  <p className="text-gray-100">
                    {profile.objective
                      ? objectives.find((o) => o.value === profile.objective)?.label || formatLabel(profile.objective)
                      : '—'}
                  </p>
                </div>
                <div>
                  <Label className="text-sm text-gray-400">Intensity</Label>
                  <p className="text-gray-100">
                    {profile.intensity
                      ? intensities.find((i) => i.value === profile.intensity)?.label || formatLabel(profile.intensity)
                      : '—'}
                  </p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {editing && (
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      )}
    </div>
  );
}
