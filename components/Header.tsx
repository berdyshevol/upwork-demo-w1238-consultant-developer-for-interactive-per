'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { SaveStatus, useJourney } from './JourneyProvider';
import { Dialog } from './ui/dialog';

const NAV = [
  { href: '/', label: 'Journey' },
  { href: '/maps/cash-flow', label: 'Cash Flow MAP' },
  { href: '/plan', label: 'Weekly Plan' },
  { href: '/settings', label: 'AI Settings' },
];

export function Header() {
  const path = usePathname();
  const { reset } = useJourney();
  const [open, setOpen] = useState(false);
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="font-serif text-lg text-ink">
          Your Financial Journey <span className="text-sm text-stone-500">· companion prototype</span>
        </Link>
        <nav className="flex flex-wrap gap-1 text-sm">
          {NAV.map((n) => {
            const on = n.href === '/' ? path === '/' : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={on ? 'page' : undefined}
                className={`rounded-md px-3 py-1.5 ${on ? 'bg-trail-100 text-trail-700' : 'text-stone-600 hover:text-ink'}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <SaveStatus />
          <button className="btn-ghost py-1.5 text-xs" onClick={() => setOpen(true)}>Reset demo</button>
        </div>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Reset the demo?">
        <p className="text-sm text-stone-600">
          This clears your calculator numbers, assessment, goal, jobs and calendar from this browser.
          Your AI key settings are kept.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
          <button className="btn-primary bg-red-700 hover:bg-red-800" onClick={async () => { setOpen(false); await reset(); }}>
            Yes, clear my data
          </button>
        </div>
      </Dialog>
    </header>
  );
}
