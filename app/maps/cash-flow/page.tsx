import { CashFlowMap } from '@/components/map/CashFlowMap';
import { MAPS } from '@/lib/seed';

export const dynamic = 'force-dynamic';

export default function CashFlowPage() {
  const m = MAPS.find((x) => x.id === 'cash-flow')!;
  return (
    <div>
      <p className="eyebrow">Financial MAP · interactive</p>
      <h1 className="mt-1 font-serif text-3xl">{m.name}</h1>
      <p className="mt-2 max-w-3xl text-stone-700">{m.summary} <span className="text-stone-500">{m.appreciation}</span></p>
      <div className="mt-6"><CashFlowMap /></div>
    </div>
  );
}
