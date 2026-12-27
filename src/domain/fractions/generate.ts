import { add, divide, equals, formatMixed, type Frac, frac, gcd, lcm, multiply, simplify, subtract } from './fraction';
import { coverUpProblem, divideProblem, divideThenSubtractProblem, type FractionProblem, multiplyProblem, simplifyProblem, toImproperProblem, toMixedProblem, unknownProblem } from './problems';

export type FractionLessonId = 'simplify' | 'cancel' | 'mixed' | 'divide' | 'unknown' | 'challenge';

export const MAX_DENOMINATOR = 12;
/** Biggest top (as an improper fraction) allowed in an answer or a number in the question. */
export const MAX_NUMERATOR = 40;
/** Biggest matching bottom needed to add or subtract. */
const MAX_COMMON = 36;
const MAX_TRIES = 5000;
/** Share of division tries that are mixed ÷ mixed. More of them are thrown away, so about 1 in 3 kept problems are. */
const MIXED_BY_MIXED = 0.4;

type Random = () => number;

/**
 * A new problem like the ones in the lesson. Candidates that aren't friendly (big numbers,
 * answers of zero or less) are thrown away and drawn again.
 */
export function generateProblem(lesson: FractionLessonId, random: Random = Math.random, avoidId?: string): FractionProblem {
  for (let i = 0; i < MAX_TRIES; i++) {
    const problem = CANDIDATE[lesson](random);
    if (problem && problem.id !== avoidId && isFriendly(problem.answer)) return problem;
  }
  throw new Error(`Could not generate a problem for "${lesson}"`);
}

function isFriendly(f: Frac): boolean {
  return f.num > 0 && f.den <= MAX_DENOMINATOR && f.num <= MAX_NUMERATOR;
}

const between = (random: Random, min: number, max: number) => min + Math.floor(random() * (max - min + 1));
const pick = <T>(random: Random, items: readonly T[]): T => items[Math.floor(random() * items.length)]!;

/** A simplified fraction less than 1, like 3/8. */
function proper(random: Random, maxDen = 10): Frac {
  const den = between(random, 2, maxDen);
  return simplify(frac(between(random, 1, den - 1), den));
}

/** A simplified mixed number from 1 to 4, like 2 1/6. */
function mixed(random: Random, maxDen = 6): Frac {
  return add(frac(between(random, 1, 3)), proper(random, maxDen));
}

const either = (random: Random) => (random() < 0.4 ? mixed(random) : proper(random));

const canMatch = (a: Frac, b: Frac) => lcm(a.den, b.den) <= MAX_COMMON;

const CANDIDATE: Record<FractionLessonId, (random: Random) => FractionProblem | null> = {
  simplify(random) {
    const f = random() < 0.4 ? mixed(random) : proper(random, MAX_DENOMINATOR);
    const by = between(random, 2, 6);
    return Math.max(f.num, f.den) * by <= 40 ? simplifyProblem(`${f.num * by}/${f.den * by}`) : null;
  },

  cancel(random) {
    const [a, b] = [proper(random, 12), proper(random, 12)];
    // Each fraction is already simplified, so there must be something to cancel diagonally.
    if (gcd(a.num, b.den) === 1 && gcd(b.num, a.den) === 1) return null;
    return multiplyProblem(formatMixed(a), formatMixed(b));
  },

  mixed(random) {
    if (random() < 0.5) return toImproperProblem(formatMixed(add(frac(between(random, 1, 4)), proper(random, 8))));
    const den = between(random, 2, 8);
    const num = den * between(random, 1, 4) + between(random, 1, den - 1);
    return toMixedProblem(`${num}/${den}`);
  },

  divide(random) {
    if (random() < MIXED_BY_MIXED) {
      const [a, b] = [mixed(random, 5), mixed(random, 5)];
      return equals(a, b) ? null : divideProblem(formatMixed(a), formatMixed(b));
    }
    const [a, b] = [either(random), random() < 0.15 ? frac(between(random, 2, 5)) : either(random)];
    return equals(a, b) ? null : divideProblem(formatMixed(a), formatMixed(b));
  },

  unknown(random) {
    const kind = pick(random, ['n-plus', 'n-times', 'n-minus', 'minus-n', 'n-divided', 'divided-by-n'] as const);
    const [known, n] = random() < 0.4 ? [mixed(random), either(random)] : [proper(random, 8), proper(random, 8)];
    // Choose n first, then work out the other side of the equals sign.
    const result = { 'n-plus': add(n, known), 'n-times': multiply(n, known), 'n-minus': subtract(n, known), 'minus-n': subtract(known, n), 'n-divided': divide(n, known), 'divided-by-n': divide(known, n) }[kind];
    if (!isFriendly(result) || !canMatch(known, result)) return null;
    // x next to × is confusing, so × problems always use n.
    const letter = kind !== 'n-times' && random() < 0.5 ? 'x' : 'n';
    return unknownProblem(kind, formatMixed(known), formatMixed(result), letter);
  },

  challenge(random) {
    const [right, part] = [mixed(random, 4), proper(random, 6)];
    const left = multiply(part, right);
    const total = mixed(random, 6);
    if (!isFriendly(left) || !canMatch(total, part)) return null;
    const texts = [formatMixed(total), formatMixed(left)] as const;
    if (random() < 0.75) return divideThenSubtractProblem(...texts, formatMixed(right));
    const result = subtract(total, part);
    return isFriendly(result) && canMatch(total, result) ? coverUpProblem(...texts, formatMixed(result)) : null;
  },
};
