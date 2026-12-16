'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useJourney } from '@/components/JourneyProvider';
import { JobPlanCard } from '@/components/JobPlanCard';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { BYOK_HINT, SHARED_WAIT, generatePlans } from '@/lib/generate';
import { JOB_TEMPLATES, seededPlan } from '@/lib/seed';
import { MAX_JOBS, cashNumbers, money, slugify, type Job } from '@/lib/state';
import { loadByok } from '@/lib/byok';

export function GoalJobs() {
  const { state, update } = useJourney();
  const { goal, jobs } = state;
  const [custom, setCustom] = useState('');
  const [busy, setBusy] = useState<null | { shared: boolean; elapsed: number }>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const full = jobs.length >= MAX_JOBS;
  const setGoal = (k: keyof typeof goal, v: string) => update((s) => ({ ...s, goal: { ...s.goal, [k]: v } }));
  const addJob = (j: Omit<Job, 'plan' | 'slot' | 'doneSteps'>) =>
    update((s) => (s.jobs.length >= MAX_JOBS || s.jobs.some((x) => x.id === j.id) ? s : { ...s, jobs: [...s.jobs, { ...j, plan: null, slot: null, doneSteps: [] }] }));
  const removeJob = (id: string) => update((s) => ({ ...s, jobs: s.jobs.filter((x) => x.id !== id) }));

  const perMonth = (() => {
    const amt = parseFloat(goal.amount);
    const d = goal.date ? new Date(goal.date + 'T00:00:00') : null;
    if (!amt || !d || isNaN(d.getTime())) return null;
    const months = (d.getFullYear() - new Date().getFullYear()) * 12 + d.getMonth() - new Date().getMonth();
    return months > 0 ? amt / months : null;
  })();

  async function generate() {
    if (!jobs.length) return;
    setNotice(null);
    setBusy({ shared: !loadByok(), elapsed: 0 });
    const titles = jobs.map((j) => j.title);
    const r = await generatePlans(
      { jobs: titles, goal: goal.text || undefined, savingsPct: cashNumbers(state.cashFlow).income ? cashNumbers(state.cashFlow).pct.savings : undefined },
      (elapsed) => setBusy((b) => (b ? { ...b, elapsed } : b)),
    );
    update((s) => ({
      ...s,
      jobs: s.jobs.map((j) => {
        const i = titles.indexOf(j.title);
        if (i < 0) return j;
        const plan = r.plans[i] ?? { ...seededPlan(j.title, j.templateId), source: 'seed' as const };
        return { ...j, plan, doneSteps: [] };
      }),
    }));
    setNotice(r.notice ?? null);
    setBusy(null);
  }

  const planned = jobs.filter((j) => j.plan);
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <p className="eyebrow">Step 1 · Goal</p>
          <h2 className="font-serif text-xl">Set one goal for this MAP</h2>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="goal-text" className="text-sm font-medium">Goal</label>
            <input id="goal-text" className="input mt-1" maxLength={120} placeholder="e.g. Build a $1,000 emergency fund by June"
              value={goal.text} onChange={(e) => setGoal('text', e.target.value)} />
          </div>
          <div>
            <label htmlFor="goal-amount" className="text-sm font-medium">Target amount</label>
            <input id="goal-amount" className="input mt-1" type="number" min={0} placeholder="1000" value={goal.amount} onChange={(e) => setGoal('amount', e.target.value)} />
          </div>
          <div>
            <label htmlFor="goal-date" className="text-sm font-medium">Target date</label>
            <input id="goal-date" className="input mt-1" type="date" value={goal.date} onChange={(e) => setGoal('date', e.target.value)} />
          </div>
          {perMonth && <p className="text-sm text-trail-700 sm:col-span-4">That’s about {money(perMonth)} a month — compare it with the Savings bucket in your calculator.</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <p className="eyebrow">Step 2 · Jobs</p>
          <h2 className="font-serif text-xl">Pick 1–3 actions that move you toward it</h2>
          <p className="text-sm text-stone-600" aria-live="polite">{jobs.length} of {MAX_JOBS} jobs chosen</p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2">
            {JOB_TEMPLATES.filter((t) => t.mapId === 'cash-flow').map((t) => {
              const on = jobs.some((j) => j.id === t.id);
              return (
                <label key={t.id} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${on ? 'border-trail-500 bg-trail-50' : 'border-stone-200'} ${!on && full ? 'opacity-50' : 'cursor-pointer'}`}>
                  <input type="checkbox" className="accent-trail-600" checked={on} disabled={!on && full}
                    onChange={() => (on ? removeJob(t.id) : addJob({ id: t.id, title: t.title, templateId: t.id }))} />
                  {t.title}
                </label>
              );
            })}
            {jobs.filter((j) => !j.templateId).map((j) => (
              <label key={j.id} className="flex cursor-pointer items-center gap-2 rounded-md border border-trail-500 bg-trail-50 px-3 py-2 text-sm">
                <input type="checkbox" className="accent-trail-600" checked onChange={() => removeJob(j.id)} />
                {j.title} <span className="text-xs text-stone-500">(custom)</span>
              </label>
            ))}
          </div>
          <form className="mt-4 flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const t = custom.trim();
            if (!t || full) return;
            addJob({ id: `custom-${slugify(t)}`.slice(0, 60), title: t.slice(0, 80) });
            setCustom('');
          }}>
            <label htmlFor="custom-job" className="sr-only">Custom job</label>
            <input id="custom-job" className="input" maxLength={80} placeholder="Or type your own job…" value={custom} disabled={full} onChange={(e) => setCustom(e.target.value)} />
            <button type="submit" className="btn-ghost whitespace-nowrap" disabled={full || !custom.trim()}>Add custom job</button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button className="btn-primary" onClick={generate} disabled={!jobs.length || !!busy}>
              {busy ? 'Generating…' : 'Generate Job Plans'}
            </button>
            {planned.length > 0 && !busy && <Link href="/plan" className="btn-ghost">Schedule on Weekly Plan →</Link>}
          </div>
          {busy?.shared && (
            <p role="status" className="mt-3 rounded-md bg-sun-100 px-3 py-2 text-sm">
              <span className="mr-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-sun-500 border-t-transparent align-middle" />
              {SHARED_WAIT} <span className="tabular-nums text-stone-500">({busy.elapsed}s)</span>
            </p>
          )}
          {notice && (
            <p role="status" className="mt-3 rounded-md bg-stone-100 px-3 py-2 text-sm">
              {notice === BYOK_HINT ? <>{BYOK_HINT} <span className="text-stone-500">Showing seeded Job Plans for now.</span> <Link href="/settings" className="underline">Open Settings</Link></> : notice}
            </p>
          )}
        </CardContent>
      </Card>

      {planned.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-xl">Your Job Plans</h2>
          {planned.map((j) => <JobPlanCard key={j.id} job={j} testPrefix="plan" />)}
        </section>
      )}
    </div>
  );
}
