'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

const placeholderMovements = [
  { name: 'Armbar', category: 'submission', belt: 'white' },
  { name: 'Triangle Choke', category: 'submission', belt: 'white' },
  { name: 'Kimura', category: 'submission', belt: 'white' },
  { name: 'Scissor Sweep', category: 'sweep', belt: 'white' },
  { name: 'Rear Naked Choke', category: 'submission', belt: 'white' },
  { name: 'Knee Slice Pass', category: 'guard_pass', belt: 'blue' },
];

const categories = ['all', 'submission', 'sweep', 'guard_pass', 'takedown', 'escape'];
const belts = ['all', 'white', 'blue', 'purple', 'brown', 'black'];

const beltColors: Record<string, string> = {
  white: 'belt-white',
  blue: 'belt-blue',
  purple: 'belt-purple',
  brown: 'belt-brown',
  black: 'belt-black',
};

export default function MovementsPage() {
  const [category, setCategory] = useState('all');
  const [belt, setBelt] = useState('all');

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-100">Movement Library</h1>

      <div className="flex flex-wrap gap-4">
        <div className="space-y-1">
          <label className="text-sm text-gray-400">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-sm text-gray-400">Belt</label>
          <select
            value={belt}
            onChange={(e) => setBelt(e.target.value)}
            className="rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100"
          >
            {belts.map((b) => (
              <option key={b} value={b}>
                {b.charAt(0).toUpperCase() + b.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {placeholderMovements.map((movement) => (
          <Card key={movement.name} className="border-gray-800 bg-gray-900">
            <CardHeader>
              <CardTitle className="text-lg text-gray-100">{movement.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Badge variant="outline" className="border-gray-700 text-gray-300">
                {movement.category}
              </Badge>
              <span className={`text-sm font-medium ${beltColors[movement.belt]}`}>
                {movement.belt} belt
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
