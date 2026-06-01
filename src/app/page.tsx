import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const features = [
  {
    title: 'Track Progress',
    description: 'Log your belt promotions, stripes, and training milestones. Watch your jiu-jitsu journey unfold.',
  },
  {
    title: 'Movement Library',
    description: 'Explore a curated library of techniques from armbars to sweeps, organized by belt level and category.',
  },
  {
    title: 'Train Smarter',
    description: 'Focus on the right techniques for your level. Build a solid foundation one move at a time.',
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0d1117] px-4">
      <div className="mx-auto max-w-3xl text-center">
        <img src="/logo.svg" alt="JiuJi Partner" className="mx-auto h-16 sm:h-20 mb-4" />
        <h1 className="text-5xl font-bold tracking-tight text-gray-100 sm:text-6xl">
          JiuJi Partner
        </h1>
        <p className="mt-4 text-lg text-gray-400 sm:text-xl">
          Master your game. One roll at a time.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link href="/auth/register">
            <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white px-8">
              Get Started
            </Button>
          </Link>
          <Link href="/auth/login">
            <Button size="lg" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800 px-8">
              Sign In
            </Button>
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-20 grid max-w-5xl gap-6 sm:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title} className="border-gray-800 bg-gray-900">
            <CardHeader>
              <CardTitle className="text-lg text-gray-100">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-gray-400">{feature.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
