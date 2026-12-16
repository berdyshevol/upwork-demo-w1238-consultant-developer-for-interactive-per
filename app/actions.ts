'use server';
import { clearState, writeState } from '@/lib/store';
import { emptyState, sanitize, type JourneyState } from '@/lib/state';

/** Persist the visitor's whole journey to their own cookie. */
export async function saveJourney(next: unknown): Promise<JourneyState> {
  const clean = sanitize(next);
  await writeState(clean);
  return clean;
}

export async function resetJourney(): Promise<JourneyState> {
  await clearState();
  return emptyState();
}
