'use client';
import { useState } from 'react';
import { LESSONS } from '@/lib/seed';
import { Card, CardContent } from '@/components/ui/card';

export function Learn({ onDone }: { onDone: () => void }) {
  const lessons = LESSONS.filter((l) => l.mapId === 'cash-flow');
  const [i, setI] = useState(0);
  const l = lessons[i];
  const last = i === lessons.length - 1;
  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardContent className="pt-6">
          <p className="eyebrow">Lesson {i + 1} of {lessons.length}</p>
          <h2 className="mt-2 font-serif text-2xl">{l.title}</h2>
          <p className="mt-3 leading-relaxed text-stone-700">{l.body}</p>
          <div className="mt-6 flex items-center justify-between">
            <button className="btn-ghost" aria-label="Previous lesson" disabled={i === 0} onClick={() => setI(i - 1)}>← Previous</button>
            <div className="flex gap-1.5" aria-hidden>
              {lessons.map((_, k) => <span key={k} className={`h-2 w-2 rounded-full ${k === i ? 'bg-trail-500' : 'bg-stone-300'}`} />)}
            </div>
            {last
              ? <button className="btn-primary" onClick={onDone}>Try the calculator →</button>
              : <button className="btn-primary" aria-label="Next lesson" onClick={() => setI(i + 1)}>Next →</button>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
