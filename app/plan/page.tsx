import { WeeklyPlan } from '@/components/WeeklyPlan';

export const dynamic = 'force-dynamic';

export default function PlanPage() {
  return (
    <div>
      <p className="eyebrow">Weekly Plan</p>
      <h1 className="mt-1 font-serif text-3xl">Make it a weekly habit</h1>
      <p className="mt-2 max-w-3xl text-stone-700">Give each job a time this week, then tick off steps as you go. Progress rolls up to the MAP.</p>
      <div className="mt-6"><WeeklyPlan /></div>
    </div>
  );
}
