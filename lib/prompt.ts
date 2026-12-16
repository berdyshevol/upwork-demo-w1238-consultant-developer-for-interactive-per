// Prompt + parser shared by the browser (BYOK) path and the server (shared fallback) path.
import { sanitizePlan, type Plan, type PlanSource } from './state';

export interface PlanRequest { jobs: string[]; goal?: string; savingsPct?: number }

export function buildPrompt(r: PlanRequest): string {
  const goal = r.goal ? `Their goal: "${r.goal.slice(0, 120)}".` : '';
  const sav = typeof r.savingsPct === 'number' ? `They currently save ${r.savingsPct}% of take-home pay (guideline 20%).` : '';
  return [
    'You are a coach for young adults working through the "Cash Flow Allocation" MAP of the book "Your Financial Journey".',
    goal, sav,
    'For each job below write a short, practical Job Plan. Educational only, no product endorsements.',
    ...r.jobs.map((j, i) => `${i + 1}. ${j.slice(0, 80)}`),
    'Reply with ONLY JSON, no prose: {"plans":[{"title":string,"steps":[3-5 short imperative steps, max 90 chars],"minutes":number,"resources":[1-3 short items],"help":[1-2 short items]}]} in the same order as the jobs.',
  ].filter(Boolean).join('\n');
}

/** Parse model text into one plan per job; null where the model's answer is unusable. */
export function parsePlans(text: string, count: number, source: PlanSource): (Plan | null)[] {
  const out: (Plan | null)[] = Array(count).fill(null);
  const a = text.indexOf('{');
  const b = text.lastIndexOf('}');
  if (a < 0 || b <= a) return out;
  try {
    const parsed = JSON.parse(text.slice(a, b + 1));
    const plans = Array.isArray(parsed?.plans) ? parsed.plans : [];
    for (let i = 0; i < count; i++) out[i] = sanitizePlan(plans[i], source);
  } catch { /* unusable → seeded fallback per job */ }
  return out;
}
