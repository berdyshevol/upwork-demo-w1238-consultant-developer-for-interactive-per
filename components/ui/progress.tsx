export function Progress({ value, label, className = '' }: { value: number; label: string; className?: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}
      className={`h-2.5 w-full overflow-hidden rounded-full bg-stone-200 ${className}`}>
      <div className="h-full rounded-full bg-trail-500 transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}
