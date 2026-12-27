import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { FractionLesson } from '@/content/grade5/fractionLessons';
import { checkAnswer, type CheckResult, EMPTY_ENTRY, type FractionEntry } from '@/domain/fractions/checkAnswer';
import { generateProblem } from '@/domain/fractions/generate';
import { NO_LESSON_PROGRESS } from '@/domain/fractions/lessonProgress';
import type { FractionProblem } from '@/domain/fractions/problems';
import { useProgressStore } from '@/state/progressStore';
import { Callout } from '../flashcard/CardPanels';
import { QuizProgress } from '../quiz/QuizParts';
import { FractionInput } from './FractionInput';
import { MathLine, MathSteps } from './MathLine';

const primary = 'rounded-2xl bg-indigo-600 px-5 py-3 text-center text-lg font-semibold text-white hover:bg-indigo-700';
const secondary = 'rounded-2xl bg-white px-5 py-3 text-center font-semibold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50';

/** The lesson's own problems, then as many generated ones as the student wants. */
export function FractionPractice({ lesson, nextLesson }: { lesson: FractionLesson; nextLesson?: FractionLesson }) {
  const progress = useProgressStore((s) => s.fractionLessons[lesson.id]) ?? NO_LESSON_PROGRESS;
  const record = useProgressStore((s) => s.recordFractionResult);
  const { practice } = lesson;
  // Continue at the first problem that isn't solved yet. When all are solved, show the summary.
  const [index, setIndex] = useState(() => {
    const first = practice.findIndex((p) => !progress.solved.includes(p.id));
    return first === -1 ? practice.length : first;
  });
  const [extra, setExtra] = useState<{ problem: FractionProblem; count: number } | null>(null);

  const more = () => setExtra((e) => ({ problem: generateProblem(lesson.id, Math.random, e?.problem.id), count: (e?.count ?? 0) + 1 }));

  if (extra) {
    return (
      <div className="grid gap-4">
        <p className="text-sm text-slate-500">
          More practice · problem {extra.count} · {progress.extraSolved} solved so far
        </p>
        <ProblemCard key={extra.count} problem={extra.problem} nextLabel="Next problem" onResult={(r) => record(lesson.id, { ...r, problemId: null })} onNext={more} />
        <button type="button" onClick={() => setExtra(null)} className={secondary}>
          Stop for now
        </button>
      </div>
    );
  }

  const problem = practice[index];
  if (!problem) {
    const solved = practice.filter((p) => progress.solved.includes(p.id)).length;
    const again = practice.filter((p) => progress.practiceAgain.includes(p.id));
    return (
      <section className="grid gap-4 rounded-3xl bg-white p-6 text-center ring-1 ring-slate-200">
        <h2 className="text-2xl font-bold">
          {solved === practice.length ? '⭐ Great work!' : 'Good practice!'} {solved} of {practice.length} solved
        </h2>
        {again.length > 0 && (
          <div className="grid gap-2">
            <p className="text-slate-600">These are good ones to try again:</p>
            <ul className="grid gap-2">
              {again.map((p) => (
                <li key={p.id} className="rounded-2xl bg-slate-50 px-4 py-2 text-xl leading-loose font-semibold">
                  <MathLine text={p.math} />
                </li>
              ))}
            </ul>
          </div>
        )}
        <button type="button" onClick={more} className={primary}>
          More practice
        </button>
        <button type="button" onClick={() => setIndex(0)} className={secondary}>
          Do these again
        </button>
        {nextLesson && (
          <Link to={`/fractions/${nextLesson.id}`} className={secondary}>
            Next: {nextLesson.title} →
          </Link>
        )}
        <Link to="/fractions" className="font-semibold text-slate-600 hover:underline">
          All fraction lessons
        </Link>
      </section>
    );
  }

  return (
    <div className="grid gap-4">
      <QuizProgress index={index} total={practice.length} />
      <ProblemCard
        key={problem.id}
        problem={problem}
        nextLabel={index + 1 < practice.length ? 'Next problem' : 'Finish'}
        onResult={(r) => record(lesson.id, { ...r, problemId: problem.id })}
        onNext={() => setIndex((i) => i + 1)}
      />
      <button type="button" onClick={more} className={secondary}>
        More practice
      </button>
    </div>
  );
}

/** One problem: a hint after the first miss, the steps after the second, and no limit on tries. */
function ProblemCard({
  problem,
  nextLabel,
  onResult,
  onNext,
}: {
  problem: FractionProblem;
  nextLabel: string;
  onResult: (result: { solved: boolean; sawSteps: boolean }) => void;
  onNext: () => void;
}) {
  const [entry, setEntry] = useState<FractionEntry>(EMPTY_ENTRY);
  const [misses, setMisses] = useState(0);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [solved, setSolved] = useState(false);
  const [resets, setResets] = useState(0);

  const feedback = useRef<HTMLDivElement>(null);

  // On a phone the check button sits below the feedback, so bring the feedback into view.
  useEffect(() => {
    if (result) feedback.current?.scrollIntoView?.({ block: 'nearest' });
  }, [result]);

  const done = result?.kind === 'correct';
  const showSteps = misses >= 2 && !solved;

  const submit = () => {
    if (done) return;
    const checked = checkAnswer(entry, problem);
    setResult(checked);
    if (checked.kind === 'not-ready') return;
    if (checked.kind === 'correct' || checked.kind === 'correct-not-simplest') {
      if (!solved) onResult({ solved: true, sawSteps: misses >= 2 });
      setSolved(true);
    } else if (!solved) {
      // Once solved, trying to simplify further can't undo it.
      setMisses(misses + 1);
      if (misses + 1 === 2) onResult({ solved: false, sawSteps: true });
    }
  };

  const change = (next: FractionEntry) => {
    setEntry(next);
    if (result?.kind === 'not-ready') setResult(null);
  };

  return (
    <div className="grid gap-4">
      <section aria-label="Question" className="grid gap-3 rounded-[2rem] bg-white p-5 text-center shadow-lg ring-1 ring-slate-200 sm:p-8">
        {problem.challenge && <p className="font-semibold text-amber-700">🏆 Challenge</p>}
        <p className="text-lg text-slate-600">{problem.ask}</p>
        <h2 className="text-3xl leading-loose font-semibold sm:text-4xl sm:leading-loose">
          <MathLine text={problem.math} />
        </h2>
      </section>

      <div ref={feedback} role="status" aria-live="polite" className="grid scroll-mt-20 gap-3">
        {result && <Feedback result={result} problem={problem} misses={misses} solved={solved} />}
      </div>
      {showSteps && <MathSteps steps={problem.steps} />}

      {(solved || misses > 0) && (
        <div className="grid gap-3 sm:grid-flow-col">
          {!done && (
            <button
              type="button"
              className={secondary}
              onClick={() => {
                // Clears the boxes but keeps the hint in view.
                setEntry(EMPTY_ENTRY);
                setResets(resets + 1);
              }}
            >
              {solved ? 'Make it simpler' : 'Try again'}
            </button>
          )}
          {(solved || showSteps) && (
            <button type="button" autoFocus={done} onClick={onNext} className={primary}>
              {nextLabel}
            </button>
          )}
        </div>
      )}

      {!done && (
        <FractionInput key={resets} entry={entry} prefix={problem.letter && `${problem.letter} =`} startIn={problem.goal === 'mixed' ? 'whole' : 'num'} onChange={change} onSubmit={submit} />
      )}
    </div>
  );
}

function Feedback({ result, problem, misses, solved }: { result: CheckResult; problem: FractionProblem; misses: number; solved: boolean }) {
  switch (result.kind) {
    case 'not-ready':
      return <p className="text-center font-semibold text-slate-700">{result.message}</p>;
    case 'correct':
      return (
        <Callout kind="answer">
          <p className="font-semibold">Correct! 🎉</p>
          <p className="text-xl leading-loose">
            <MathLine text={problem.letter ? `${problem.letter} = ${problem.answerText}` : `${problem.math} = ${problem.answerText}`} />
          </p>
        </Callout>
      );
    case 'correct-not-simplest':
      return <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-center text-lg font-semibold text-emerald-900">Correct! Can you make it simpler?</p>;
    case 'wrong-form':
    case 'wrong': {
      if (solved) return <p className="text-center font-semibold text-slate-700">Not quite, but your first answer still counts. Divide the top and bottom by the same number.</p>;
      return (
        <>
          <p className="text-center font-semibold text-slate-700">{result.kind === 'wrong-form' ? 'You are close!' : misses < 2 ? 'Not yet. Here is a hint.' : 'This one is tricky. Let’s look at the steps together.'}</p>
          <Callout kind="hint">
            <span className="text-lg leading-loose">
              <MathLine text={result.kind === 'wrong' ? result.hint : result.message} />
            </span>
          </Callout>
        </>
      );
    }
  }
}
