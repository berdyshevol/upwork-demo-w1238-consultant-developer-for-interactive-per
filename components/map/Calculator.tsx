'use client';
import { useJourney } from '@/components/JourneyProvider';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { GUIDELINE } from '@/lib/seed';
import { cashNumbers, money, type JourneyState } from '@/lib/state';
import { AllocationChart } from './AllocationChart';

type Key = keyof JourneyState['cashFlow'];
const ROWS: { key: Exclude<Key, 'income'>; label: string; hint: string }[] = [
  { key: 'taxesBenefits', label: 'Taxes & benefits', hint: 'Withholding, health premiums, retirement match' },
  { key: 'savings', label: 'Savings', hint: 'Emergency fund, goals, investing' },
  { key: 'spending', label: 'Spending', hint: 'Rent, food, transport, fun' },
];

export function Calculator() {
  const { state, update } = useJourney();
  const cf = state.cashFlow;
  const n = cashNumbers(cf);
  const set = (k: Key, v: string) => update((s) => ({ ...s, cashFlow: { ...s.cashFlow, [k]: v } }));
  const gap = GUIDELINE.savings - n.pct.savings;

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <CardHeader>
          <p className="eyebrow">Excel tool · rebuilt for the web</p>
          <h2 className="font-serif text-xl">Cash-flow allocation calculator</h2>
          <p className="text-sm text-stone-600">Type your monthly numbers. Everything updates as you type.</p>
        </CardHeader>
        <CardContent>
          <label htmlFor="cf-income" className="text-sm font-medium">Monthly take-home income</label>
          <Money id="cf-income" value={cf.income} onChange={(v) => set('income', v)} />

          <table className="mt-5 w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
                <th className="py-2 font-medium">Bucket</th>
                <th className="py-2 font-medium">Monthly $</th>
                <th className="py-2 text-right font-medium">You</th>
                <th className="py-2 text-right font-medium">Guideline</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.key} className="border-b border-stone-100 align-top">
                  <td className="py-3 pr-3">
                    <label htmlFor={`cf-${r.key}`} className="font-medium">{r.label}</label>
                    <p className="text-xs text-stone-500">{r.hint}</p>
                  </td>
                  <td className="py-2 pr-3"><Money id={`cf-${r.key}`} value={cf[r.key]} onChange={(v) => set(r.key, v)} /></td>
                  <td className="py-3 text-right tabular-nums" data-testid={`pct-${r.key}`}>{n.pct[r.key]}%</td>
                  <td className="py-3 text-right tabular-nums text-stone-500" data-testid={`guideline-${r.key}`}>{GUIDELINE[r.key]}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="pt-3 font-medium">Total allocated</td>
                <td className="pt-3 tabular-nums font-medium" data-testid="total-allocated">{money(n.total)}</td>
              </tr>
              <tr>
                <td className="pt-1 font-medium">Unallocated</td>
                <td className={`pt-1 tabular-nums font-semibold ${n.unallocated < 0 ? 'text-red-700' : 'text-trail-700'}`} data-testid="unallocated">{money(n.unallocated)}</td>
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <h2 className="font-serif text-xl">Your split vs. the guideline</h2>
          <p className="text-sm text-stone-600">Percent of take-home income. Guideline: {GUIDELINE.taxesBenefits}/{GUIDELINE.savings}/{GUIDELINE.spending}.</p>
        </CardHeader>
        <CardContent>
          <AllocationChart data={ROWS.map((r) => ({ name: r.label, you: n.pct[r.key], guideline: GUIDELINE[r.key] }))} />
          <ul className="mt-4 space-y-2 text-sm">
            {n.income > 0 && n.unallocated < 0 && (
              <li className="rounded-md bg-red-50 px-3 py-2 text-red-800">⚠ Over-allocated by {money(-n.unallocated)} — trim a bucket so the plan fits your pay.</li>
            )}
            {n.income > 0 && n.unallocated > 0 && (
              <li className="rounded-md bg-sun-100 px-3 py-2">{money(n.unallocated)} has no job yet. Give it one — savings is a good home.</li>
            )}
            {n.income > 0 && (gap > 0
              ? <li className="rounded-md bg-stone-100 px-3 py-2">Savings is {gap} points below the {GUIDELINE.savings}% guideline. Closing it means about {money((gap / 100) * n.income)} more a month.</li>
              : <li className="rounded-md bg-trail-100 px-3 py-2 text-trail-700">✓ Savings meets the {GUIDELINE.savings}% guideline.</li>)}
            {n.income === 0 && <li className="text-stone-500">Enter your take-home income to compare with the guideline.</li>}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function Money({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative mt-1">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-stone-400">$</span>
      <input id={id} className="input pl-6 tabular-nums" type="number" inputMode="decimal" min={0} step="any"
        value={value} placeholder="0" onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
