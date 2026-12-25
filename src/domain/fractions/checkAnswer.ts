import { equals, type Frac, frac, fromMixed, gcd } from './fraction';
import type { FractionProblem } from './problems';

/** What was typed: digits only, empty when a box was left blank. */
export interface FractionEntry {
  whole: string;
  num: string;
  den: string;
}

export const EMPTY_ENTRY: FractionEntry = { whole: '', num: '', den: '' };

export type CheckResult =
  /** Nothing to grade yet (blank box or zero bottom). Doesn't count as a try. */
  | { kind: 'not-ready'; message: string }
  | { kind: 'correct' }
  | { kind: 'correct-not-simplest' }
  /** Right amount, but not the form this lesson teaches. */
  | { kind: 'wrong-form'; message: string }
  | { kind: 'wrong'; hint: string };

export function checkAnswer(entry: FractionEntry, problem: Pick<FractionProblem, 'answer' | 'goal' | 'hint' | 'mistakes' | 'start'>): CheckResult {
  const { whole, num, den } = entry;
  if (!whole && !num && !den) return { kind: 'not-ready', message: 'Type your answer first.' };
  if ([whole, num, den].some((v) => v && !/^\d+$/.test(v))) return { kind: 'not-ready', message: 'Use numbers only.' };
  if (den && Number(den) === 0) return { kind: 'not-ready', message: 'The bottom number can’t be 0. Try another number.' };
  if (!num !== !den) return { kind: 'not-ready', message: 'Fill in both the top and the bottom. For a whole number, use only the “Whole” box.' };

  const w = Number(whole || 0);
  const hasFraction = num !== '';
  const value: Frac = hasFraction ? fromMixed(w, Number(num), Number(den)) : frac(w);

  if (!equals(value, problem.answer)) {
    return { kind: 'wrong', hint: problem.mistakes.find((m) => equals(m.value, value))?.hint ?? problem.hint };
  }

  const n = Number(num || 0);
  const d = Number(den || 1);
  const simplest = !hasFraction || (n > 0 && d > 1 && gcd(n, d) === 1 && (w === 0 || n < d));

  if (problem.goal === 'simplest' && !simplest) {
    const same = problem.start?.num === value.num && problem.start.den === value.den;
    return {
      kind: 'wrong-form',
      message: same ? 'That is the fraction we started with. Divide the top and bottom by the same number.' : 'Good start! It is the same amount. You can divide the top and bottom again.',
    };
  }
  if (problem.goal === 'improper' && (w > 0 || !hasFraction)) {
    return { kind: 'wrong-form', message: 'Same amount! Now write it with only a top and a bottom. Leave “Whole” empty.' };
  }
  if (problem.goal === 'mixed' && (w === 0 || n >= d)) {
    return { kind: 'wrong-form', message: 'Same amount! Now write it as a whole number and a smaller fraction.' };
  }
  return { kind: simplest ? 'correct' : 'correct-not-simplest' };
}
