// Shared (client + server) shape of everything a visitor writes. Lives in the
// `yfj_state` cookie — never in server memory (see .claude/adr/0001).
import { seededPlan, type PlanBody } from './seed';

export type PlanSource = 'seed' | 'ai' | 'shared';
export interface Plan extends PlanBody { source: PlanSource }
export interface Slot { day: string; time: string }
export interface Job { id: string; title: string; templateId?: string; plan: Plan | null; slot: Slot | null; doneSteps: number[] }
export interface JourneyState {
  cashFlow: { income: string; taxesBenefits: string; savings: string; spending: string };
  assessment: { answers: (number | null)[]; score: number | null };
  goal: { text: string; amount: string; date: string };
  jobs: Job[];
}

export const MAX_JOBS = 3;
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const TIMES = Array.from({ length: 15 }, (_, i) => `${String(i + 7).padStart(2, '0')}:00`);

export function emptyState(): JourneyState {
  return {
    cashFlow: { income: '', taxesBenefits: '', savings: '', spending: '' },
    assessment: { answers: [null, null, null, null, null], score: null },
    goal: { text: '', amount: '', date: '' },
    jobs: [],
  };
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const strList = (v: unknown, n: number, max: number) =>
  Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).slice(0, n).map((x: string) => x.slice(0, max)) : [];

export function sanitizePlan(p: unknown, source: PlanSource): Plan | null {
  if (!p || typeof p !== 'object') return null;
  const o = p as Record<string, unknown>;
  const steps = strList(o.steps, 6, 110);
  if (!steps.length) return null;
  const minutes = Math.max(5, Math.min(600, Math.round(Number(o.minutes) || 30)));
  return { steps, minutes, resources: strList(o.resources, 4, 80), help: strList(o.help, 3, 80), source };
}

/** Coerce anything (a parsed cookie, a server-action argument) into a valid state. */
export function sanitize(input: unknown): JourneyState {
  const s = emptyState();
  if (!input || typeof input !== 'object') return s;
  const o = input as Record<string, any>;
  const cf = o.cashFlow ?? {};
  for (const k of ['income', 'taxesBenefits', 'savings', 'spending'] as const) s.cashFlow[k] = str(cf[k], 12);
  const ans = Array.isArray(o.assessment?.answers) ? o.assessment.answers : [];
  s.assessment.answers = s.assessment.answers.map((_, i) => (Number.isInteger(ans[i]) && ans[i] >= 0 && ans[i] < 5 ? ans[i] : null));
  s.assessment.score = typeof o.assessment?.score === 'number' ? Math.max(0, Math.min(100, o.assessment.score)) : null;
  s.goal = { text: str(o.goal?.text, 120), amount: str(o.goal?.amount, 12), date: str(o.goal?.date, 10) };
  const jobs = Array.isArray(o.jobs) ? o.jobs : [];
  s.jobs = jobs.slice(0, MAX_JOBS).flatMap((j: any): Job[] => {
    if (!j || typeof j.id !== 'string' || typeof j.title !== 'string') return [];
    const title = j.title.slice(0, 80);
    const templateId = typeof j.templateId === 'string' ? j.templateId.slice(0, 40) : undefined;
    let plan: Plan | null = null;
    if (j.plan === 'seed') plan = { ...seededPlan(title, templateId), source: 'seed' };
    else if (j.plan) plan = sanitizePlan(j.plan, j.plan.source === 'shared' ? 'shared' : j.plan.source === 'seed' ? 'seed' : 'ai');
    const slot = j.slot && (DAYS as readonly string[]).includes(j.slot.day) && TIMES.includes(j.slot.time) ? { day: j.slot.day, time: j.slot.time } : null;
    const max = plan?.steps.length ?? 0;
    const doneSteps = Array.isArray(j.doneSteps) ? [...new Set<number>(j.doneSteps.filter((n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < max))] : [];
    return [{ id: j.id.slice(0, 60), title, templateId, plan, slot, doneSteps }];
  });
  return s;
}

/** Compact form for the cookie: seeded plans are stored as the marker 'seed' and rebuilt from seed data. */
export function compact(s: JourneyState): unknown {
  return { ...s, jobs: s.jobs.map((j) => ({ ...j, plan: j.plan?.source === 'seed' ? 'seed' : j.plan })) };
}

export function cashNumbers(cf: JourneyState['cashFlow']) {
  const n = (v: string) => { const x = parseFloat(v.replace(/[$,\s]/g, '')); return Number.isFinite(x) && x > 0 ? x : 0; };
  const income = n(cf.income), taxesBenefits = n(cf.taxesBenefits), savings = n(cf.savings), spending = n(cf.spending);
  const total = taxesBenefits + savings + spending;
  const pct = (x: number) => (income > 0 ? Math.round((x / income) * 100) : 0);
  return { income, taxesBenefits, savings, spending, total, unallocated: income - total,
    pct: { taxesBenefits: pct(taxesBenefits), savings: pct(savings), spending: pct(spending) } };
}

export function money(n: number) {
  const s = '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
  return n < 0 ? '-' + s : s;
}

export function jobProgress(j: Job) {
  const total = j.plan?.steps.length ?? 0;
  return total ? Math.round((j.doneSteps.length / total) * 100) : 0;
}

export function mapProgress(s: JourneyState) {
  const total = s.jobs.reduce((a, j) => a + (j.plan?.steps.length ?? 0), 0);
  const done = s.jobs.reduce((a, j) => a + (j.plan ? j.doneSteps.length : 0), 0);
  return total ? Math.round((done / total) * 100) : 0;
}

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
