'use client';
import { useId, type ReactNode } from 'react';

export function Tabs({ tabs, value, onChange }: {
  tabs: { id: string; label: string; content: ReactNode }[];
  value: string;
  onChange: (id: string) => void;
}) {
  const uid = useId();
  return (
    <div>
      <div role="tablist" className="flex flex-wrap gap-1 rounded-lg bg-stone-100 p-1">
        {tabs.map((t, i) => {
          const on = t.id === value;
          return (
            <button key={t.id} id={`${uid}-tab-${t.id}`} role="tab" aria-selected={on} aria-controls={`${uid}-panel-${t.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(t.id)}
              onKeyDown={(e) => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
                onChange(next.id);
                document.getElementById(`${uid}-tab-${next.id}`)?.focus();
              }}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${on ? 'bg-white text-ink shadow-sm' : 'text-stone-600 hover:text-ink'}`}>
              {t.label}
            </button>
          );
        })}
      </div>
      {tabs.filter((t) => t.id === value).map((t) => (
        <div key={t.id} role="tabpanel" id={`${uid}-panel-${t.id}`} className="pt-6">
          {t.content}
        </div>
      ))}
    </div>
  );
}
