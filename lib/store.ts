import 'server-only';
import { cookies } from 'next/headers';
import { compact, emptyState, sanitize, type JourneyState } from './state';

const COOKIE = 'yfj_state';
const LIMIT = 3800; // browsers cap a cookie at 4 KB

const encode = (v: unknown) => Buffer.from(JSON.stringify(v), 'utf8').toString('base64url');

/** Safe in any server component, action or route. Never throws on a bad cookie. */
export async function readState(): Promise<JourneyState> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return emptyState();
  try {
    return sanitize(JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')));
  } catch {
    return emptyState();
  }
}

/** ONLY callable from a server action or a route handler. */
export async function writeState(next: JourneyState): Promise<void> {
  let value = encode(compact(next));
  // Over budget: shorten AI-written plan text until it fits, rather than lose the write.
  for (let cut = 80; value.length > LIMIT && cut >= 20; cut -= 15) {
    const trimmed: JourneyState = {
      ...next,
      jobs: next.jobs.map((j) => j.plan && j.plan.source !== 'seed'
        ? { ...j, plan: { ...j.plan, steps: j.plan.steps.map((x) => x.slice(0, cut)), resources: j.plan.resources.slice(0, 2).map((x) => x.slice(0, cut)), help: j.plan.help.slice(0, 1).map((x) => x.slice(0, cut)) } }
        : j),
    };
    value = encode(compact(trimmed));
  }
  (await cookies()).set(COOKIE, value, {
    path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function clearState(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
