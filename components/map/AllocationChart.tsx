'use client';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

// Categorical slots 1 and 2 of the validated reference palette (light surface).
const YOU = '#257de0';
const GUIDE = '#f47230';

export function AllocationChart({ data }: { data: { name: string; you: number; guideline: number }[] }) {
  return (
    <div data-testid="allocation-chart" className="h-64 w-full" role="img" aria-label="Allocation chart" aria-describedby="alloc-desc">
      <p id="alloc-desc" className="sr-only">Your split versus the guideline: {data.map((d) => `${d.name} ${d.you}% vs ${d.guideline}%`).join('; ')}.</p>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }} barGap={2} barCategoryGap="24%">
          <CartesianGrid vertical={false} stroke="#e7e5e4" />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#57534e' }} axisLine={{ stroke: '#d6d3d1' }} tickLine={false} />
          <YAxis unit="%" tick={{ fontSize: 12, fill: '#57534e' }} axisLine={false} tickLine={false} domain={[0, (max: number) => Math.max(60, Math.ceil(max / 10) * 10)]} />
          <Tooltip cursor={{ fill: '#f5f5f4' }} formatter={(v) => `${v}%`} />
          <Legend itemSorter={null} wrapperStyle={{ fontSize: 12, color: '#1c2a33' }} />
          <Bar dataKey="you" name="Your split" fill={YOU} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="guideline" name="Guideline" fill={GUIDE} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
