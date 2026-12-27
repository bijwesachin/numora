import { add, divide, equals, formatFrac, formatMixed, frac, type Frac, gcd, lcm, multiply, parseFrac, simplify, subtract, toMixed } from './fraction';

/**
 * Builds practice problems with their hints, worked steps and known mistakes, so problems from
 * the lesson and generated ones teach in exactly the same way.
 *
 * Text uses the fraction markup drawn by `MathLine`: `3/4`, `2 1/6`, `{9>3}` for a canceled
 * number and `[[…]]` for the cover-up box.
 */

/** `simplest`, `improper` and `mixed` need the form being taught. `value` accepts any equal form. */
export type AnswerGoal = 'value' | 'simplest' | 'improper' | 'mixed';

export interface FractionProblem {
  id: string;
  /** What to do, e.g. "Simplify". */
  ask: string;
  math: string;
  /** Number as written in the problem, for spotting an answer that hasn't changed. */
  start?: Frac;
  answer: Frac;
  answerText: string;
  goal: AnswerGoal;
  /** The letter to find, when the answer is the value of n or x. */
  letter?: string;
  hint: string;
  steps: string[];
  /** Wrong answers that show which mistake was made. */
  mistakes: { value: Frac; hint: string }[];
  challenge?: boolean;
}

type Draft = Omit<FractionProblem, 'id' | 'answerText' | 'mistakes' | 'answer'> & {
  answer: Frac;
  mistakes: [value: Frac | null, hint: string][];
};

function build({ mistakes, answer, ...rest }: Draft): FractionProblem {
  const kept: FractionProblem['mistakes'] = [];
  for (const [value, hint] of mistakes) {
    // A mistake that happens to give the right value, or can't be typed, tells us nothing.
    if (!value || value.num < 0 || equals(value, answer) || kept.some((k) => equals(k.value, value))) continue;
    kept.push({ value, hint });
  }
  const answerText = rest.goal === 'improper' || rest.goal === 'simplest' ? formatFrac(answer) : formatMixed(answer);
  return {
    ...rest,
    id: `${rest.goal}:${rest.math}`,
    answer,
    answerText,
    steps: rest.letter ? [...rest.steps, `So ${rest.letter} = ${answerText}`] : rest.steps,
    mistakes: kept,
  };
}

/** "3/2 = 1 1/2" when there is a mixed or whole form to show, otherwise just the fraction. */
function withMixed(f: Frac): string {
  return f.num >= f.den ? `${formatFrac(f)} = ${formatMixed(f)}` : formatFrac(f);
}

/* ---------- Lesson 1 ---------- */

export function simplifyProblem(text: string): FractionProblem {
  const start = parseFrac(text);
  const answer = simplify(start);
  const g = gcd(start.num, start.den);
  const oneSided = 'Divide the top and the bottom by the same number. It looks like only one of them changed.';
  return build({
    ask: 'Simplify',
    math: text,
    start,
    answer,
    goal: 'simplest',
    hint: `Look for a number that goes into both ${start.num} and ${start.den}.`,
    steps: [`${g} goes into both ${start.num} and ${start.den}.`, `Top: ${start.num} ÷ ${g} = ${answer.num}`, `Bottom: ${start.den} ÷ ${g} = ${answer.den}`, `${text} = ${formatFrac(answer)}`, ...(answer.num > answer.den ? [`You can also write ${formatFrac(answer)} = ${formatMixed(answer)}`] : [])],
    mistakes: [
      [frac(answer.num, start.den), oneSided],
      [frac(start.num, answer.den), oneSided],
    ],
  });
}

/* ---------- Lesson 2 ---------- */

/** Cancels every top with every bottom, then multiplies. Used by multiplying and dividing. */
export function multiplySteps(a: Frac, b: Frac): string[] {
  const before = [a.num, b.num, a.den, b.den];
  const now = [...before];
  const show = (i: number) => (now[i] === before[i] ? `${now[i]}` : `{${before[i]}>${now[i]}}`);
  const steps: string[] = [];
  // Diagonal pairs first, then straight up and down.
  for (const [top, bottom] of [[0, 3], [1, 2], [0, 2], [1, 3]] as const) {
    const g = gcd(now[top]!, now[bottom]!);
    if (g === 1) continue;
    const pair = `Cancel ${now[top]} and ${now[bottom]}. Divide both by ${g}:`;
    now[top]! /= g;
    now[bottom]! /= g;
    steps.push(`${pair} ${show(0)}/${show(2)} × ${show(1)}/${show(3)}`);
  }
  const [n1, n2, d1, d2] = now as [number, number, number, number];
  steps.push(`Multiply tops: ${n1} × ${n2} = ${n1 * n2}. Multiply bottoms: ${d1} × ${d2} = ${d1 * d2}.`);
  steps.push(`That gives ${withMixed(frac(n1 * n2, d1 * d2))}`);
  return steps;
}

export function multiplyProblem(left: string, right: string): FractionProblem {
  const a = parseFrac(left);
  const b = parseFrac(right);
  return build({
    ask: 'Cancel first, then multiply',
    math: `${left} × ${right}`,
    answer: multiply(a, b),
    goal: 'value',
    hint: 'Pick one top and one bottom. Is there a number that goes into both? Diagonal pairs are fine.',
    steps: multiplySteps(a, b),
    mistakes: [
      [frac(0), 'When a number is divided by itself, it becomes 1, not 0.'],
      [divide(a, b), 'It looks like one fraction got flipped. For ×, do not flip. Multiply top by top and bottom by bottom.'],
      [frac(a.num + b.num, a.den + b.den), 'It looks like you added. Here we multiply the tops and multiply the bottoms.'],
      [add(a, b), 'It looks like you added. Here we multiply the tops and multiply the bottoms.'],
    ],
  });
}

/* ---------- Lesson 3 ---------- */

function improperStep(text: string): string {
  const f = parseFrac(text);
  const { whole, num, den } = toMixed(f);
  return `${whole} × ${den} = ${whole * den}. Then ${whole * den} + ${num} = ${f.num}. So ${text} = ${formatFrac(f)}`;
}

export function toImproperProblem(text: string): FractionProblem {
  const answer = parseFrac(text);
  const { whole, num, den } = toMixed(answer);
  return build({
    ask: 'Write as an improper fraction',
    math: text,
    answer,
    goal: 'improper',
    hint: `Multiply the whole number by the bottom: ${whole} × ${den}. Then add the top.`,
    steps: [`Multiply the whole by the bottom: ${whole} × ${den} = ${whole * den}`, `Add the top: ${whole * den} + ${num} = ${answer.num}`, `Keep the bottom: ${den}`, `${text} = ${formatFrac(answer)}`],
    mistakes: [
      [frac(whole * den, den), `Good start! Now add the top number, ${num}.`],
      [frac(whole + num, den), `Multiply the whole number by the bottom first. Then add the top.`],
      [frac(whole * num, den), `Multiply the whole number by the bottom, not by the top.`],
      [frac(whole * num + den, den), `Multiply the whole number by the bottom, not by the top.`],
      [frac(num, den), `Don’t forget the ${whole} whole${whole === 1 ? '' : 's'}.`],
    ],
  });
}

export function toMixedProblem(text: string): FractionProblem {
  const start = parseFrac(text);
  const { whole, num, den } = toMixed(start);
  const answer = simplify(start);
  const unsimplified = `${whole} ${num}/${den}`;
  return build({
    ask: 'Write as a mixed number',
    math: text,
    start,
    answer,
    goal: 'mixed',
    hint: `How many times does ${den} fit into ${start.num}? What is left over?`,
    steps: [
      `Divide: ${start.num} ÷ ${den} = ${whole}, with ${num} left over.`,
      `${whole} is the whole number. The leftover ${num} is the new top.`,
      `${text} = ${unsimplified}`,
      ...(formatMixed(answer) === unsimplified ? [] : [`Simplify: ${unsimplified} = ${formatMixed(answer)}`]),
    ],
    mistakes: [
      [frac(num * den + whole, den), `Check the places. ${den} fits ${whole} time${whole === 1 ? '' : 's'}, so that is the whole number. The leftover goes on top.`],
      [frac(whole), 'You found the whole number. Now write what is left over as a fraction.'],
      [frac(num, den), 'That is the leftover part. How many wholes are there too?'],
    ],
  });
}

/* ---------- Lesson 4 ---------- */

const flip = (f: Frac): Frac => frac(f.den, f.num);

function convertSteps(...texts: string[]): string[] {
  return texts.flatMap((t) => (t.includes(' ') ? [`Change the mixed number: ${improperStep(t)}`] : t.includes('/') ? [] : [`Write ${t} as a fraction: ${t}/1`]));
}

function divideSteps(left: string, right: string): string[] {
  const a = parseFrac(left);
  const b = parseFrac(right);
  return [...convertSteps(left, right), `Keep ${formatFrac(a)}. Change ÷ to ×. Flip ${formatFrac(b)}: it becomes ${formatFrac(flip(b))}`, ...multiplySteps(a, flip(b))];
}

/** The fraction part only, for spotting a forgotten whole number. */
function withoutWhole(text: string): Frac {
  return parseFrac(text.replace(/^\d+ /, ''));
}

export function divideProblem(left: string, right: string): FractionProblem {
  const a = parseFrac(left);
  const b = parseFrac(right);
  const hasMixed = `${left}|${right}`.includes(' ');
  return build({
    ask: 'Divide',
    math: `${left} ÷ ${right}`,
    answer: divide(a, b),
    goal: 'value',
    hint: `${hasMixed ? 'Change mixed numbers to improper fractions first. Then keep' : 'Keep'} the first fraction, change ÷ to ×, and flip the second.`,
    steps: divideSteps(left, right),
    mistakes: [
      [multiply(a, b), 'It looks like you multiplied without flipping. Flip the second fraction.'],
      [divide(b, a), 'It looks like the first fraction got flipped. Keep the first one. Flip only the second.'],
      [flip(multiply(a, b)), 'It looks like both fractions got flipped. Keep the first one. Flip only the second.'],
      [hasMixed ? divide(withoutWhole(left), withoutWhole(right)) : null, 'Remember the whole numbers. Change each mixed number to an improper fraction first.'],
    ],
  });
}

/* ---------- Lesson 5 ---------- */

/** Rewrites both with matching bottoms, then adds or subtracts. */
function combineSteps(a: Frac, op: '+' | '−', b: Frac): string[] {
  const den = lcm(a.den, b.den);
  const scaled = (f: Frac) => frac((f.num * den) / f.den, den);
  const [x, y] = [scaled(a), scaled(b)];
  const changed = ([[a, x], [b, y]] as const).filter(([from]) => from.den !== den).map(([from, to]) => `${formatFrac(from)} = ${formatFrac(to)}`);
  const total = frac(op === '+' ? x.num + y.num : x.num - y.num, den);
  const simple = simplify(total);
  return [
    ...(changed.length ? [`Make the bottoms match: ${changed.join(' and ')}`] : []),
    `${formatFrac(x)} ${op} ${formatFrac(y)} = ${formatFrac(total)}`,
    ...(simple.den === total.den ? [] : [`Simplify: ${formatFrac(total)} = ${formatFrac(simple)}`]),
    ...(simple.num >= simple.den ? [`${withMixed(simple)}`] : []),
  ];
}

function matchHint(a: Frac, b: Frac): string {
  const den = lcm(a.den, b.den);
  const off = [a, b].find((f) => f.den !== den);
  return off ? ` Make the bottoms match: ${formatFrac(off)} = ${(off.num * den) / off.den}/${den}` : '';
}

/** n + a = c, n − a = c, a − n = c, n × a = c, n ÷ a = c, a ÷ n = c. */
export type UnknownKind = 'n-plus' | 'n-times' | 'n-minus' | 'minus-n' | 'n-divided' | 'divided-by-n';

const WHOLE_NUMBER_TRICK: Record<UnknownKind, { like: string; answer: string; act: string }> = {
  'n-plus': { like: 'n + 3 = 10', answer: 'n = 7', act: 'subtract' },
  'n-times': { like: 'n × 4 = 12', answer: 'n = 3', act: 'divide' },
  'n-minus': { like: 'n − 3 = 7', answer: 'n = 10', act: 'add' },
  'minus-n': { like: '10 − n = 7', answer: 'n = 3', act: 'subtract' },
  'n-divided': { like: 'n ÷ 4 = 3', answer: 'n = 12', act: 'multiply' },
  'divided-by-n': { like: '12 ÷ n = 3', answer: 'n = 4', act: 'divide' },
};

/** `letter` stands for the unknown. Avoid x with ×, where the two are easy to mix up. */
export function unknownProblem(kind: UnknownKind, known: string, result: string, letter: 'n' | 'x' = 'n'): FractionProblem {
  const a = parseFrac(known);
  const c = parseFrac(result);
  const trick = WHOLE_NUMBER_TRICK[kind];
  const think = `Try whole numbers: ${trick.like.replace('n', letter)}. You ${trick.act}, so ${trick.answer.replace('n', letter)}.`;
  const mixedHint = `${known}|${result}`.includes(' ') ? ' Change mixed numbers to improper fractions first.' : '';
  const base = { ask: `Find ${letter}`, goal: 'value', letter } as const;
  const addedAcross: [Frac, string] = [frac(a.num + c.num, a.den + c.den), 'Don’t add the bottoms. Make the bottoms match, then add only the tops.'];
  switch (kind) {
    case 'n-plus':
      return build({
        ...base,
        math: `${letter} + ${known} = ${result}`,
        answer: subtract(c, a),
        hint: `${think}${mixedHint}${matchHint(c, a)}`,
        steps: [think, `Do the same here: ${letter} = ${result} − ${known}`, ...convertSteps(result, known), ...combineSteps(c, '−', a)],
        mistakes: [[add(c, a), `It looks like you added. Something was added to ${letter}, so subtract it.`], addedAcross],
      });
    case 'n-times':
      return build({
        ...base,
        math: `${letter} × ${known} = ${result}`,
        answer: divide(c, a),
        hint: `${think}${mixedHint}`,
        steps: [think, `Do the same here: ${letter} = ${result} ÷ ${known}`, ...divideSteps(result, known)],
        mistakes: [
          [multiply(c, a), 'It looks like you multiplied. Undo × by dividing.'],
          [divide(a, c), `Check the order. Start with ${result}, then divide by ${known}`],
        ],
      });
    case 'n-minus':
      return build({
        ...base,
        math: `${letter} − ${known} = ${result}`,
        answer: add(c, a),
        hint: `${think}${mixedHint}${matchHint(c, a)}`,
        steps: [think, `Do the same here: ${letter} = ${result} + ${known}`, ...convertSteps(result, known), ...combineSteps(c, '+', a)],
        mistakes: [
          [subtract(c, a), `It looks like you subtracted. Something was taken away from ${letter}, so add it back.`],
          [subtract(a, c), `It looks like you subtracted. Something was taken away from ${letter}, so add it back.`],
          addedAcross,
        ],
      });
    case 'minus-n':
      return build({
        ...base,
        math: `${known} − ${letter} = ${result}`,
        answer: subtract(a, c),
        hint: `${think}${mixedHint}${matchHint(a, c)}`,
        steps: [think, `Do the same here: ${letter} = ${known} − ${result}`, ...convertSteps(known, result), ...combineSteps(a, '−', c)],
        mistakes: [[add(a, c), `It looks like you added. When ${letter} comes after −, subtract again.`], addedAcross],
      });
    case 'n-divided':
      return build({
        ...base,
        math: `${letter} ÷ ${known} = ${result}`,
        answer: multiply(c, a),
        hint: `${think}${mixedHint}`,
        steps: [think, `Do the same here: ${letter} = ${result} × ${known}`, ...convertSteps(result, known), ...multiplySteps(c, a)],
        mistakes: [
          [divide(c, a), 'It looks like you divided. Undo ÷ by multiplying.'],
          [divide(a, c), 'It looks like you divided. Undo ÷ by multiplying.'],
        ],
      });
    case 'divided-by-n':
      return build({
        ...base,
        math: `${known} ÷ ${letter} = ${result}`,
        answer: divide(a, c),
        hint: `${think}${mixedHint}`,
        steps: [think, `Do the same here: ${letter} = ${known} ÷ ${result}`, ...divideSteps(known, result)],
        mistakes: [
          [multiply(a, c), `It looks like you multiplied. When ${letter} comes after ÷, divide again.`],
          [divide(c, a), `Check the order. Start with ${known}, then divide by ${result}`],
        ],
      });
  }
}

/** total − part ÷ n = result, solved by covering up the division. */
export function coverUpProblem(total: string, part: string, result: string): FractionProblem {
  const [a, b, c] = [parseFrac(total), parseFrac(part), parseFrac(result)];
  const box = subtract(a, c);
  return build({
    ask: 'Find n',
    math: `${total} − ${part} ÷ n = ${result}`,
    answer: divide(b, box),
    goal: 'value',
    letter: 'n',
    challenge: true,
    hint: `Cover the division with a box: ${total} − [[]] = ${result}. Find the box first.`,
    steps: [
      `Cover the division: ${total} − [[${part} ÷ n]] = ${result}`,
      `Find the box: [[]] = ${total} − ${result}`,
      ...convertSteps(total, result),
      ...combineSteps(a, '−', c),
      `Uncover it: ${part} ÷ n = ${formatMixed(box)}`,
      `n comes after ÷, so divide again: n = ${part} ÷ ${formatMixed(box)}`,
      ...divideSteps(part, formatMixed(box)),
    ],
    mistakes: [
      [box, 'You found the box! Now uncover it and find n.'],
      [divide(subtract(a, b), c), 'It looks like you subtracted before dividing. The division goes together. Cover it with a box.'],
      [multiply(b, box), 'You found the box! When n comes after ÷, divide again.'],
      [divide(box, b), `Check the order. Start with ${part}, then divide by the box.`],
    ],
  });
}

/* ---------- Unit challenge ---------- */

/** total − left ÷ right. Division comes first. */
export function divideThenSubtractProblem(total: string, left: string, right: string): FractionProblem {
  const [a, b, c] = [parseFrac(total), parseFrac(left), parseFrac(right)];
  const part = divide(b, c);
  return build({
    ask: 'Work it out',
    math: `${total} − ${left} ÷ ${right}`,
    answer: subtract(a, part),
    goal: 'value',
    challenge: true,
    hint: `Divide before subtracting. Start with ${left} ÷ ${right}`,
    steps: [
      `Divide first: ${total} − [[${left} ÷ ${right}]]`,
      ...divideSteps(left, right),
      `Now subtract: ${total} − ${formatMixed(part)}`,
      ...convertSteps(total),
      ...combineSteps(a, '−', part),
    ],
    mistakes: [
      [divide(subtract(a, b), c), 'It looks like you subtracted before dividing. Do the division first.'],
      [part, 'You did the division! Now subtract it from the first number.'],
      [add(a, part), 'The division is right. Now subtract it. Don’t add.'],
      [subtract(a, multiply(b, c)), 'Remember to flip the second fraction when you divide.'],
      [subtract(a, divide(c, b)), 'It looks like the wrong fraction got flipped. Flip only the one after ÷.'],
    ],
  });
}
