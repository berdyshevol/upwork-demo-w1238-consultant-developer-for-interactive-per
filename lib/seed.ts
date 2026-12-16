import seed from '@/data/seed.json';

export type MapGroup = 'foundational' | 'financial';
export interface MapInfo { id: string; name: string; group: MapGroup; summary: string; appreciation: string; status: string }
export interface Lesson { mapId: string; title: string; body: string }
export interface Question { id: string; text: string; options: { label: string; points: number }[] }
export interface PlanBody { steps: string[]; minutes: number; resources: string[]; help: string[] }
export interface JobTemplate { id: string; mapId: string; title: string; defaultPlan: PlanBody }

export const MAPS = seed.maps as MapInfo[];
export const LESSONS = seed.lessons as Lesson[];
export const QUESTIONS = seed.assessmentQuestions as Question[];
export const JOB_TEMPLATES = seed.jobTemplates as JobTemplate[];
export const GUIDELINE = seed.guideline as { taxesBenefits: number; savings: number; spending: number };

/** The seeded plan for a job: its template's default, or a generic plan for a custom job. */
export function seededPlan(title: string, templateId?: string): PlanBody {
  const t = JOB_TEMPLATES.find((j) => j.id === templateId);
  if (t) return t.defaultPlan;
  return {
    steps: [
      `Write down what "${title}" looks like when it's done`,
      'Break it into one action you can finish in 15 minutes',
      'Put that action on your Weekly Plan',
      'Do it, then note what got in the way',
      'Decide the next action and schedule it',
    ],
    minutes: 30,
    resources: ['Your Cash Flow MAP numbers', 'The Weekly Plan page'],
    help: ['A friend or mentor to check in with after the first week'],
  };
}

export function scoreLabel(score: number): { label: string; text: string } {
  if (score < 30) return { label: 'First steps', text: 'You are at the start of the trail. Knowing your take-home pay and writing a simple plan will move you fastest.' };
  if (score < 60) return { label: 'Getting started', text: 'You have some of the pieces. Automating savings and a short weekly review will turn good intentions into a habit.' };
  if (score < 85) return { label: 'Building momentum', text: 'Your cash flow is mostly directed. Close the gap to the 20% savings guideline and protect it with an emergency fund.' };
  return { label: 'On track', text: 'Your cash flow is working for you. Keep the weekly review and raise savings as your income grows.' };
}
