// Shared-key fallback for visitors without their own key. Talks to the author's
// async job queue at DEMO_LLM_URL; this demo holds no credential of its own.
// POST creates a job (returns its id); GET ?id= polls it once. The browser drives
// the polling and gives up after ~3 minutes, so no request here hangs.
import { NextResponse } from 'next/server';
import { buildPrompt, parsePlans } from '@/lib/prompt';

export const dynamic = 'force-dynamic';

function base(): string | null {
  const v = process.env.DEMO_LLM_URL?.trim();
  return v ? v.replace(/\/+$/, '') : null;
}

export async function POST(req: Request) {
  const url = base();
  if (!url) return NextResponse.json({ mode: 'off' });
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ mode: 'error', error: 'Bad request' }, { status: 400 }); }
  const jobs: string[] = Array.isArray(body?.jobs) ? body.jobs.filter((j: unknown) => typeof j === 'string').slice(0, 3) : [];
  if (!jobs.length) return NextResponse.json({ mode: 'error', error: 'No jobs chosen' }, { status: 400 });
  const prompt = buildPrompt({
    jobs,
    goal: typeof body.goal === 'string' ? body.goal : undefined,
    savingsPct: typeof body.savingsPct === 'number' ? body.savingsPct : undefined,
  });
  try {
    const created = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, profile: 'simple' }),
      signal: AbortSignal.timeout(15_000),
    });
    if (created.status === 429) return NextResponse.json({ mode: 'rate-limited' });
    if (!created.ok) return NextResponse.json({ mode: 'error', error: `Shared AI unavailable (${created.status})` });
    const { id } = await created.json();
    if (!Number.isInteger(Number(id))) return NextResponse.json({ mode: 'error', error: 'Shared AI returned no job id' });
    return NextResponse.json({ mode: 'queued', id: Number(id), count: jobs.length });
  } catch {
    return NextResponse.json({ mode: 'error', error: 'Shared AI could not be reached' });
  }
}

export async function GET(req: Request) {
  const url = base();
  if (!url) return NextResponse.json({ status: 'off' });
  const params = new URL(req.url).searchParams;
  const id = params.get('id') ?? '';
  const count = Math.max(1, Math.min(3, Number(params.get('count')) || 1));
  if (!/^\d{1,12}$/.test(id)) return NextResponse.json({ status: 'error', error: 'Bad job id' }, { status: 400 });
  try {
    const res = await fetch(`${url}/${id}`, { signal: AbortSignal.timeout(15_000), cache: 'no-store' });
    if (res.status === 429) return NextResponse.json({ status: 'running' });
    const job = await res.json();
    if (job?.status === 'running' || job?.status === 'queued' || job?.status === 'pending') return NextResponse.json({ status: 'running' });
    if (job?.status === 'done' && typeof job.response === 'string') {
      return NextResponse.json({ status: 'done', plans: parsePlans(job.response, count, 'shared') });
    }
    return NextResponse.json({ status: 'error', error: typeof job?.error === 'string' ? job.error.slice(0, 200) : 'Shared AI failed' });
  } catch {
    return NextResponse.json({ status: 'running' }); // transient: let the client keep polling within its bound
  }
}
