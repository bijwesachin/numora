import type { ReactNode } from 'react';
import { Fraction, type FractionPart } from './Fraction';

/** Cover-up box, then an optional whole number with a fraction whose parts may be canceled. */
const TOKEN = /\[\[(.*?)\]\]|(?:(\d+) )?(\d+|\{\d+>\d+\})\/(\d+|\{\d+>\d+\})/g;

/**
 * Draws Fraction Lab text. `3/4` and `2 1/6` become stacked fractions, `{9>3}` is a 9 canceled
 * to 3, and `[[…]]` is the cover-up box (empty when nothing is inside).
 */
export function MathLine({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const [all, boxed, whole, num, den] = match;
    if (match.index > last) out.push(text.slice(last, match.index));
    out.push(
      boxed !== undefined ? (
        <CoverBox key={match.index} content={boxed} />
      ) : (
        <Fraction key={match.index} num={part(num!)} den={part(den!)} whole={whole === undefined ? undefined : Number(whole)} />
      ),
    );
    last = match.index + all.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

function part(token: string): FractionPart {
  const [value, now] = token.replace(/[{}]/g, '').split('>').map(Number);
  return { value: value!, now };
}

function CoverBox({ content }: { content: string }) {
  if (!content) {
    return (
      <span className="mx-1 inline-block size-[1.3em] rounded-lg bg-amber-100 align-middle ring-2 ring-amber-400">
        <span className="sr-only">box</span>
      </span>
    );
  }
  return (
    <span className="mx-1 inline-block rounded-xl bg-amber-100 px-2 py-1 align-middle ring-2 ring-amber-400">
      <span className="sr-only">box around </span>
      <MathLine text={content} />
      <span className="sr-only">, end of box</span>
    </span>
  );
}

/** Numbered worked steps, styled like the flashcard steps. */
export function MathSteps({ steps }: { steps: string[] }) {
  return (
    <ol className="grid gap-2" aria-label="Steps">
      {steps.map((step, i) => (
        <li key={i} className="flex items-center gap-3 rounded-2xl bg-emerald-50 px-4 py-2.5 text-emerald-950">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-600 text-sm font-semibold text-white">{i + 1}</span>
          <span className="min-w-0 text-lg leading-loose">
            <MathLine text={step} />
          </span>
        </li>
      ))}
    </ol>
  );
}
