import type { HTMLAttributes } from 'react';

export function Card({ className = '', ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-xl border border-stone-200 bg-white shadow-sm ${className}`} {...p} />;
}
export function CardHeader({ className = '', ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`px-5 pt-5 ${className}`} {...p} />;
}
export function CardContent({ className = '', ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`px-5 pb-5 pt-3 ${className}`} {...p} />;
}
