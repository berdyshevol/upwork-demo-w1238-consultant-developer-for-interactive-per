'use client';
import { loadByok } from './byok';
import { generatePlansWithKey } from './llm';
import type { PlanRequest } from './prompt';
import type { Plan } from './state';

export const BYOK_HINT = 'Choose a provider and paste your API key in Settings to enable live AI.';
export const SHARED_WAIT = "Answering on the author's shared key, this takes a while. Add your own key in Settings for instant replies.";

export type Route = 'byok' | 'shared' | 'off';
export interface GenResult { plans: (Plan | null)[]; route: Route; notice?: string }

const POLL_MS = 2000;
const GIVE_UP_MS = 180_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Own key → browser calls the provider directly. No key → our /api/job-plan route
 * queues the prompt on the author's shared endpoint and we poll it (bounded at
 * ~3 minutes). Null plans are filled with seeded plans by the caller.
 */
export async function generatePlans(req: PlanRequest, onProgress: (elapsedSec: number) => void): Promise<GenResult> {
  const cfg = loadByok();
  const none: (Plan | null)[] = req.jobs.map(() => null);
  if (cfg) {
    try {
      return { plans: await generatePlansWithKey(cfg, req), route: 'byok' };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return { plans: none, route: 'byok', notice: `Your AI provider returned an error (${msg.slice(0, 140)}). Showing seeded plans instead — check your key in Settings.` };
    }
  }

  let created: { mode: string; id?: number; count?: number; error?: string };
  try {
    created = await (await fetch('/api/job-plan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(req) })).json();
  } catch {
    created = { mode: 'error', error: 'Could not reach the server' };
  }
  if (created.mode === 'off') return { plans: none, route: 'off', notice: BYOK_HINT };
  if (created.mode === 'rate-limited') return { plans: none, route: 'shared', notice: 'The shared AI key is busy right now — showing seeded plans. Try Generate again in a minute, or add your own key in Settings.' };
  if (created.mode !== 'queued' || !created.id) return { plans: none, route: 'shared', notice: `${created.error ?? 'Shared AI unavailable'} — showing seeded plans. ${BYOK_HINT}` };

  const start = Date.now();
  while (Date.now() - start < GIVE_UP_MS) {
    await sleep(POLL_MS);
    onProgress(Math.round((Date.now() - start) / 1000));
    try {
      const job = await (await fetch(`/api/job-plan?id=${created.id}&count=${req.jobs.length}`, { cache: 'no-store' })).json();
      if (job.status === 'running') continue;
      if (job.status === 'done') return { plans: job.plans, route: 'shared' };
      return { plans: none, route: 'shared', notice: `Shared AI failed (${job.error ?? 'unknown error'}) — showing seeded plans.` };
    } catch { /* keep polling until the bound */ }
  }
  return { plans: none, route: 'shared', notice: 'The shared AI key took longer than 3 minutes — showing seeded plans. Add your own key in Settings for instant replies.' };
}
