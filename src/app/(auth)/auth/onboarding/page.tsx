'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Progress, ProgressIndicator, ProgressValue, ProgressLabel } from '@/components/ui/progress';
import { formatLabel } from '@/lib/utils';

const STEPS = ['Personal Info', 'BJJ Background', 'Training Goals', 'Done'];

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

export default function OnboardingPage() {
  const { data: session, update } = useSession();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    age: '' as string,
    belt: 'WHITE',
    stripes: '0',
    bjjAcademy: '',
    timeTraining: '' as string,
    trainingsPerWeek: '' as string,
    objective: 'RECREATIONAL',
    intensity: 'MODERATE',
    weight: '' as string,
  });

  function updateField(field: string, value: string | null) {
    if (value === null) return;
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleNext() {
    if (step === 0 && (!form.firstName || !form.lastName || !form.age)) {
      toast.error('Please fill in all fields');
      return;
    }
    if (step === 1 && (!form.bjjAcademy || !form.timeTraining)) {
      toast.error('Please fill in all fields');
      return;
    }
    if (step === 2 && !form.trainingsPerWeek) {
      toast.error('Please fill in all fields');
      return;
    }

    if (step < 3) {
      setStep(step + 1);
    }
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${baseUrl}/auth/onboarding`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${(session as any)?.accessToken}`,
        },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          age: parseInt(form.age),
          belt: form.belt,
          stripes: parseInt(form.stripes),
          bjjAcademy: form.bjjAcademy,
          timeTraining: parseInt(form.timeTraining),
          trainingsPerWeek: parseInt(form.trainingsPerWeek),
          objective: form.objective,
          intensity: form.intensity,
          weight: form.weight ? parseFloat(form.weight) : undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to complete onboarding');
      }

      await update({
        onboardingComplete: true,
        firstName: form.firstName,
        lastName: form.lastName,
      });
      toast.success('Welcome to JiuJi Partner!');
      window.location.href = '/dashboard';
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100;

  function renderStep() {
    switch (step) {
      case 0:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-gray-300">First Name</Label>
              <Input
                id="firstName"
                value={form.firstName}
                onChange={(e) => updateField('firstName', e.target.value)}
                placeholder="John"
                required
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
                required
                className="bg-gray-800 border-gray-700 text-gray-100"
              />
            </div>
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
                required
                className="bg-gray-800 border-gray-700 text-gray-100"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight" className="text-gray-300">Weight (kg, optional)</Label>
              <Input
                id="weight"
                type="number"
                step="0.1"
                value={form.weight}
                onChange={(e) => updateField('weight', e.target.value)}
                placeholder="80"
                className="bg-gray-800 border-gray-700 text-gray-100"
              />
            </div>
          </div>
        );
      case 1:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="belt" className="text-gray-300">Belt</Label>
              <Select
                value={form.belt}
                onValueChange={(v) => updateField('belt', v)}
              >
                <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-gray-100">
                  <span className="flex flex-1 text-left">
{formatLabel(form.belt)}
                  </span>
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
              <Label htmlFor="stripes" className="text-gray-300">Stripes</Label>
              <Select
                value={form.stripes}
                onValueChange={(v) => updateField('stripes', v)}
              >
                <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-gray-100">
                  <SelectValue />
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
              <Label htmlFor="bjjAcademy" className="text-gray-300">BJJ Academy</Label>
              <Input
                id="bjjAcademy"
                value={form.bjjAcademy}
                onChange={(e) => updateField('bjjAcademy', e.target.value)}
                placeholder="Gracie Barra"
                required
                className="bg-gray-800 border-gray-700 text-gray-100"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="timeTraining" className="text-gray-300">Time Training (months)</Label>
              <Input
                id="timeTraining"
                type="number"
                min={0}
                value={form.timeTraining}
                onChange={(e) => updateField('timeTraining', e.target.value)}
                placeholder="12"
                required
                className="bg-gray-800 border-gray-700 text-gray-100"
              />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Training Objective</Label>
              <Select
                value={form.objective}
                onValueChange={(v) => updateField('objective', v)}
              >
                <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-gray-100">
                  <span className="flex flex-1 text-left">
                    {formatLabel(form.objective)}
                  </span>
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
              <Label className="text-gray-300">Training Intensity</Label>
              <Select
                value={form.intensity}
                onValueChange={(v) => updateField('intensity', v)}
              >
                <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-gray-100">
                  <span className="flex flex-1 text-left">
                    {formatLabel(form.intensity)}
                  </span>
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
            <div className="space-y-2">
              <Label htmlFor="trainingsPerWeek" className="text-gray-300">Trainings Per Week</Label>
              <Input
                id="trainingsPerWeek"
                type="number"
                min={1}
                max={7}
                value={form.trainingsPerWeek}
                onChange={(e) => updateField('trainingsPerWeek', e.target.value)}
                placeholder="3"
                required
                className="bg-gray-800 border-gray-700 text-gray-100"
              />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-100">Review Your Info</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p><span className="text-gray-400">Name:</span> {form.firstName} {form.lastName}</p>
              <p><span className="text-gray-400">Age:</span> {form.age}</p>
              {form.weight && <p><span className="text-gray-400">Weight:</span> {form.weight} kg</p>}
              <p><span className="text-gray-400">Belt:</span> {formatLabel(form.belt)} &mdash; {form.stripes} stripe{form.stripes !== '1' ? 's' : ''}</p>
              <p><span className="text-gray-400">Academy:</span> {form.bjjAcademy}</p>
              <p><span className="text-gray-400">Time Training:</span> {form.timeTraining} months</p>
              <p><span className="text-gray-400">Objective:</span> {objectives.find((o) => o.value === form.objective)?.label}</p>
              <p><span className="text-gray-400">Intensity:</span> {intensities.find((i) => i.value === form.intensity)?.label}</p>
              <p><span className="text-gray-400">Trainings/Week:</span> {form.trainingsPerWeek}</p>
            </div>
          </div>
        );
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d1117] px-4">
      <Card className="w-full max-w-lg bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-100">Set Up Your Profile</CardTitle>
          <CardDescription className="text-gray-400">
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </CardDescription>
          <Progress value={progress} className="mt-2">
            <ProgressLabel />
            <ProgressIndicator />
            <ProgressValue />
          </Progress>
        </CardHeader>
        <CardContent>
          {renderStep()}
        </CardContent>
        <CardFooter className="flex justify-between">
          {step > 0 ? (
            <Button
              variant="outline"
              onClick={() => setStep(step - 1)}
              disabled={loading}
              className="border-gray-700 text-gray-300 hover:bg-gray-800"
            >
              Back
            </Button>
          ) : (
            <div />
          )}
          {step < 3 ? (
            <Button
              onClick={handleNext}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Next
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {loading ? 'Saving...' : 'Finish'}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
