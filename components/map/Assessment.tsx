'use client';
import { useJourney } from '@/components/JourneyProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { QUESTIONS, scoreLabel } from '@/lib/seed';

export function Assessment() {
  const { state, update } = useJourney();
  const answers = state.assessment.answers;
  const answered = answers.filter((a) => a !== null).length;
  const score = state.assessment.score;

  const choose = (qi: number, oi: number) =>
    update((s) => {
      const a = s.assessment.answers.map((x, i) => (i === qi ? oi : x));
      const complete = a.every((x) => x !== null);
      const sc = complete ? a.reduce<number>((t, x, i) => t + QUESTIONS[i].options[x as number].points, 0) : null;
      return { ...s, assessment: { answers: a, score: sc } };
    });

  const interp = score !== null ? scoreLabel(score) : null;
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {QUESTIONS.map((q, qi) => (
          <Card key={q.id}>
            <CardContent className="pt-5">
              <fieldset>
                <legend className="font-medium">{qi + 1}. {q.text}</legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, oi) => (
                    <label key={oi} className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm ${answers[qi] === oi ? 'border-trail-500 bg-trail-50' : 'border-stone-200'}`}>
                      <input type="radio" name={q.id} data-testid={`q${qi + 1}-opt${oi}`} checked={answers[qi] === oi} onChange={() => choose(qi, oi)} className="accent-trail-600" />
                      {o.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="h-fit lg:sticky lg:top-4">
        <CardContent className="pt-5">
          <p className="eyebrow">Readiness score</p>
          {interp ? (
            <>
              <p className="mt-2 font-serif text-5xl"><span data-testid="assessment-score">{score}</span><span className="text-xl text-stone-400">/100</span></p>
              <Progress value={score!} label="Readiness score" className="mt-3" />
              <p className="mt-3 text-lg font-semibold text-trail-700" data-testid="assessment-label">{interp.label}</p>
              <p className="mt-1 text-sm text-stone-700">{interp.text}</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-stone-600">Answer all 5 questions to see your score. ({answered} of 5 answered)</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
