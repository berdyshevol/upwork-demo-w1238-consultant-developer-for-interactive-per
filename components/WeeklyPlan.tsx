'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useJourney } from './JourneyProvider';
import { JobPlanCard } from './JobPlanCard';
import { Progress } from './ui/progress';
import { DAYS, TIMES, mapProgress, slugify, type Job, type Slot } from '@/lib/state';

const DAY_NAMES: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
const fmtTime = (t: string) => { const h = Number(t.slice(0, 2)); return `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`; };

export function WeeklyPlan() {
  const { state, update } = useJourney();
  const jobs = state.jobs.filter((j) => j.plan);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const setSlot = (id: string, slot: Slot | null) => update((s) => ({ ...s, jobs: s.jobs.map((j) => (j.id === id ? { ...j, slot } : j)) }));
  const toggleStep = (id: string, i: number) =>
    update((s) => ({ ...s, jobs: s.jobs.map((j) => (j.id !== id ? j : { ...j, doneSteps: j.doneSteps.includes(i) ? j.doneSteps.filter((x) => x !== i) : [...j.doneSteps, i].sort() })) }));

  if (!jobs.length) {
    return (
      <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
        <h2 className="font-serif text-xl">No jobs yet</h2>
        <p className="mt-2 text-sm text-stone-600">Pick 1–3 jobs and generate their plans in the Cash Flow MAP, then schedule them here.</p>
        <Link href="/maps/cash-flow" className="btn-primary mt-4">Go to the Cash Flow MAP</Link>
      </div>
    );
  }

  const mp = mapProgress(state);
  const chip = (j: Job) => (
    <span key={j.id} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', j.id); e.dataTransfer.effectAllowed = 'move'; }}
      className="block cursor-grab truncate rounded bg-trail-600 px-1.5 py-0.5 text-[11px] font-medium text-white" title={`${j.title} — drag to move`}>
      {j.title}
    </span>
  );
  const unscheduled = jobs.filter((j) => !j.slot);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Cash Flow Allocation MAP</span>
          <span className="tabular-nums text-stone-600">{mp}% of steps done</span>
        </div>
        <Progress value={mp} label="Cash Flow Allocation MAP progress" className="mt-2 h-3" />
      </div>

      <section aria-labelledby="cal-h" className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="cal-h" className="font-serif text-xl">This week</h2>
          <p className="text-xs text-stone-500">Drag a job onto a time, or use the Day and Time pickers on each card.</p>
        </div>
        {unscheduled.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-md bg-sun-100 px-3 py-2 text-xs"
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); setSlot(e.dataTransfer.getData('text/plain'), null); }}>
            <span className="font-medium">Not scheduled yet:</span>
            {unscheduled.map((j) => <span key={j.id} className="max-w-[14rem]">{chip(j)}</span>)}
          </div>
        )}
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] table-fixed border-collapse text-xs">
            <thead>
              <tr>
                <th className="w-14" />
                {DAYS.map((d) => <th key={d} scope="col" className="pb-1 font-medium text-stone-600">{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {TIMES.map((t) => (
                <tr key={t}>
                  <th scope="row" className="pr-2 text-right align-top font-normal text-stone-500">{fmtTime(t)}</th>
                  {DAYS.map((d) => {
                    const key = `${d}-${t}`;
                    const here = jobs.filter((j) => j.slot?.day === d && j.slot.time === t);
                    return (
                      <td key={d} data-testid={`slot-${key}`}
                        onDragOver={(e) => { e.preventDefault(); setDragOver(key); }}
                        onDragLeave={() => setDragOver((k) => (k === key ? null : k))}
                        onDrop={(e) => { e.preventDefault(); setDragOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) setSlot(id, { day: d, time: t }); }}
                        className={`h-7 border border-stone-100 p-0.5 align-top ${dragOver === key ? 'bg-trail-100' : ''}`}>
                        <div className="space-y-0.5">{here.map(chip)}</div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-xl">Job Plans</h2>
        {jobs.map((j) => (
          <div key={j.id} className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">When:</span>
              <label className="sr-only" htmlFor={`day-${slugify(j.id)}`}>Day for {j.title}</label>
              <select id={`day-${slugify(j.id)}`} className="input w-36" value={j.slot?.day ?? ''}
                onChange={(e) => setSlot(j.id, e.target.value ? { day: e.target.value, time: j.slot?.time ?? '19:00' } : null)}>
                <option value="">Unscheduled</option>
                {DAYS.map((d) => <option key={d} value={d}>{DAY_NAMES[d]}</option>)}
              </select>
              <label className="sr-only" htmlFor={`time-${slugify(j.id)}`}>Time for {j.title}</label>
              <select id={`time-${slugify(j.id)}`} className="input w-28" value={j.slot?.time ?? ''} disabled={!j.slot}
                onChange={(e) => j.slot && setSlot(j.id, { day: j.slot.day, time: e.target.value })}>
                {!j.slot && <option value="">—</option>}
                {TIMES.map((t) => <option key={t} value={t}>{fmtTime(t)}</option>)}
              </select>
              {j.slot && <span className="text-stone-500">{DAY_NAMES[j.slot.day]} at {fmtTime(j.slot.time)}</span>}
            </div>
            <JobPlanCard job={j} testPrefix="job" onToggleStep={(i) => toggleStep(j.id, i)} />
          </div>
        ))}
      </section>
    </div>
  );
}
