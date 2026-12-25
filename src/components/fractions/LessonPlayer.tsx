import { useEffect, useRef, useState } from 'react';
import type { FractionLesson, LessonScreen } from '@/content/grade5/fractionLessons';
import { VisualExplanation } from '../flashcard/CardPanels';
import { FractionPractice } from './FractionPractice';
import { MathLine } from './MathLine';

const EYEBROW: Record<LessonScreen['kind'], { label: string; className: string }> = {
  explain: { label: '📘 Learn', className: 'text-indigo-700' },
  example: { label: '✏️ Example', className: 'text-emerald-700' },
  why: { label: '🤔 Why it works', className: 'text-sky-700' },
  watch: { label: '⚠️ Watch out for', className: 'text-rose-700' },
};

/** Steps through a lesson one idea at a time, ending with practice. */
export function LessonPlayer({ lesson, nextLesson }: { lesson: FractionLesson; nextLesson?: FractionLesson }) {
  const { screens } = lesson;
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const go = (to: number) => {
    moved.current = true;
    setShown(0);
    setIndex(to);
  };

  // Move keyboard and screen-reader focus to each new screen, but not on first load.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [index]);

  const screen = screens[index];
  if (!screen) {
    return (
      <div className="grid gap-4">
        <button type="button" onClick={() => go(0)} className="justify-self-start font-semibold text-indigo-700 hover:underline">
          ← See the lesson again
        </button>
        <FractionPractice lesson={lesson} nextLesson={nextLesson} />
      </div>
    );
  }

  const stepsLeft = screen.kind === 'example' && shown < screen.steps.length;
  const eyebrow = EYEBROW[screen.kind];

  return (
    <div className="grid gap-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Part {index + 1} of {screens.length + 1}
        </p>
        <button type="button" onClick={() => go(screens.length)} className="font-semibold text-indigo-700 hover:underline pointer-coarse:min-h-11">
          Go to practice →
        </button>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
        <div className="h-full rounded-full bg-indigo-500 transition-[width]" style={{ width: `${(100 * index) / screens.length}%` }} />
      </div>

      <section className="grid gap-5 rounded-[2rem] bg-white p-5 shadow-lg ring-1 ring-slate-200 sm:p-8">
        <div>
          <p className={`font-semibold ${eyebrow.className}`}>{eyebrow.label}</p>
          <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none sm:text-3xl">
            {screen.title}
          </h2>
        </div>
        {screen.kind === 'example' ? (
          <>
            <p className="text-center text-3xl leading-loose font-semibold sm:text-4xl sm:leading-loose">
              <MathLine text={screen.math} />
            </p>
            <ol aria-label="Steps" aria-live="polite" className="grid gap-3">
              {screen.steps.slice(0, shown).map((step, i) => (
                <li key={i} className="grid gap-1 rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-950">
                  <span className="text-lg">{step.say}</span>
                  <span className="text-2xl leading-loose font-semibold">
                    <MathLine text={step.math} />
                  </span>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <>
            <div className="grid gap-2 text-xl leading-relaxed">
              {screen.lines.map((line) => (
                <p key={line}>
                  <MathLine text={line} />
                </p>
              ))}
            </div>
            {screen.visual && <VisualExplanation spec={screen.visual} />}
            {screen.math && (
              <div className="grid gap-1 rounded-2xl bg-slate-50 px-4 py-3 text-center text-2xl leading-loose font-semibold">
                {screen.math.map((line) => (
                  <p key={line}>
                    <MathLine text={line} />
                  </p>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <div className="grid grid-cols-[auto_1fr] gap-3">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => go(index - 1)}
          className="rounded-2xl bg-white px-5 py-3 text-lg font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-40"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => (stepsLeft ? setShown(shown + 1) : go(index + 1))}
          className="rounded-2xl bg-indigo-600 px-5 py-3 text-lg font-semibold text-white hover:bg-indigo-700"
        >
          {stepsLeft ? (shown === 0 ? 'Show the first step' : 'Show the next step') : index + 1 < screens.length ? 'Next' : 'Start practice'}
        </button>
      </div>
    </div>
  );
}
