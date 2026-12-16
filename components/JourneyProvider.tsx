'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { resetJourney, saveJourney } from '@/app/actions';
import type { JourneyState } from '@/lib/state';

type SaveStatus = 'saved' | 'saving' | 'error';
interface Ctx {
  state: JourneyState;
  update: (fn: (s: JourneyState) => JourneyState) => void;
  reset: () => Promise<void>;
  status: SaveStatus;
}
const JourneyCtx = createContext<Ctx | null>(null);

export function useJourney() {
  const c = useContext(JourneyCtx);
  if (!c) throw new Error('useJourney outside JourneyProvider');
  return c;
}

/**
 * Holds the visitor's journey in React state and mirrors every change into the
 * `yfj_state` cookie through a server action. Saves are serialised: at most one in
 * flight, and the latest state always wins.
 */
export function JourneyProvider({ initial, children }: { initial: JourneyState; children: ReactNode }) {
  const [state, setState] = useState(initial);
  const [status, setStatus] = useState<SaveStatus>('saved');
  const latest = useRef(initial);
  const dirty = useRef(false);
  const inFlight = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(async () => {
    if (inFlight.current || !dirty.current) return;
    inFlight.current = true;
    dirty.current = false;
    try {
      await saveJourney(latest.current);
    } catch {
      dirty.current = true;
      setStatus('error');
      inFlight.current = false;
      return;
    }
    inFlight.current = false;
    if (dirty.current) void flush();
    else setStatus('saved');
  }, []);

  const update = useCallback((fn: (s: JourneyState) => JourneyState) => {
    const next = fn(latest.current);
    latest.current = next;
    setState(next);
    dirty.current = true;
    setStatus('saving');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 250);
  }, [flush]);

  const reset = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    dirty.current = false;
    setStatus('saving');
    const empty = await resetJourney();
    latest.current = empty;
    setState(empty);
    setStatus('saved');
  }, []);

  // Don't lose a pending edit if the visitor navigates away mid-debounce.
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty.current || inFlight.current) e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, []);

  return <JourneyCtx.Provider value={{ state, update, reset, status }}>{children}</JourneyCtx.Provider>;
}

export function SaveStatus() {
  const { status } = useJourney();
  const text = status === 'saved' ? 'Saved to this browser' : status === 'saving' ? 'Saving…' : 'Not saved — retrying on next change';
  return (
    <span data-testid="save-status" aria-live="polite" className={`text-xs ${status === 'error' ? 'text-red-700' : 'text-stone-500'}`}>
      {text}
    </span>
  );
}
