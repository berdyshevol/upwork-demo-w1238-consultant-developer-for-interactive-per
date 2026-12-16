import Link from 'next/link';
import { MAPS, type MapGroup } from '@/lib/seed';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

const GROUPS: { id: MapGroup; title: string; blurb: string }[] = [
  { id: 'foundational', title: 'Foundational MAPs', blurb: 'Who you are and where you want to go — the ground every money decision stands on.' },
  { id: 'financial', title: 'Financial MAPs', blurb: 'The working tools: where your money flows, what you own and owe, and what protects it.' },
];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-trail-600 to-trail-700 px-6 py-10 text-white sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-trail-100">Appreciation · Why this journey matters</p>
        <h1 className="mt-2 max-w-2xl font-serif text-3xl sm:text-4xl">Your Financial Journey</h1>
        <p className="mt-4 max-w-2xl text-trail-50">
          The decisions you make with your first paychecks compound for decades. Each MAP in the book walks you through
          the same four moves: <strong>learn</strong> the idea, <strong>assess</strong> where you stand, set a <strong>goal</strong>,
          and pick <strong>jobs</strong> that become a weekly plan. Start with Cash Flow Allocation — it’s where every other plan begins.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/maps/cash-flow" className="btn bg-white text-trail-700 hover:bg-trail-50">Start the Cash Flow MAP</Link>
          <Link href="/plan" className="btn border border-white/40 text-white hover:bg-white/10">See my Weekly Plan</Link>
        </div>
      </section>

      {GROUPS.map((g) => (
        <section key={g.id} data-testid={`group-${g.id}`} aria-labelledby={`h-${g.id}`}>
          <h2 id={`h-${g.id}`} className="font-serif text-2xl">{g.title}</h2>
          <p className="mt-1 text-sm text-stone-600">{g.blurb}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MAPS.filter((m) => m.group === g.id).map((m) => {
              const live = m.status === 'live';
              return (
                <Card key={m.id} data-testid="map-card" className={`flex flex-col ${live ? 'ring-2 ring-trail-500' : ''}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-lg">{m.name}</h3>
                      {live
                        ? <span className="rounded-full bg-trail-100 px-2 py-0.5 text-xs font-medium text-trail-700">Interactive</span>
                        : <span className="whitespace-nowrap rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600">Coming in Phase 2</span>}
                    </div>
                    <p className="mt-2 text-sm text-stone-700">{m.summary}</p>
                  </CardHeader>
                  <CardContent className="mt-auto">
                    <div className="rounded-md bg-sun-100 px-3 py-2 text-sm">
                      <p className="text-xs font-semibold text-stone-700">Why this matters</p>
                      <p className="mt-0.5 text-stone-700">{m.appreciation}</p>
                    </div>
                    {live && (
                      <Link href={`/maps/${m.id}`} aria-label={`Open the ${m.name} MAP`} className="btn-primary mt-4 w-full">
                        Open MAP →
                      </Link>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
