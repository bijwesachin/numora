import { seededRandom } from '../deck/ordering';
import { checkAnswer, type FractionEntry } from './checkAnswer';
import { add, divide, equals, formatFrac, formatMixed, frac, fromMixed, gcd, multiply, parseFrac, simplify, subtract, toMixed } from './fraction';
import { type FractionLessonId, generateProblem, MAX_DENOMINATOR, MAX_NUMERATOR } from './generate';
import { parseFractionLessons, recordLessonResult } from './lessonProgress';
import { coverUpProblem, divideProblem, divideThenSubtractProblem, type FractionProblem, multiplyProblem, simplifyProblem, toImproperProblem, toMixedProblem, unknownProblem } from './problems';
import { spokenFraction } from './words';

const entry = (text: string): FractionEntry => {
  const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(text);
  return m ? { whole: m[1] ?? '', num: m[2]!, den: m[3]! } : { whole: text, num: '', den: '' };
};
const check = (problem: FractionProblem, text: string) => checkAnswer(entry(text), problem);
const hintFor = (problem: FractionProblem, text: string) => {
  const result = check(problem, text);
  return result.kind === 'wrong' ? result.hint : result.kind;
};

describe('fraction math', () => {
  it('simplifies and does all four operations exactly', () => {
    expect(simplify(frac(6, 8))).toEqual(frac(3, 4));
    expect(add(frac(1, 10), frac(2, 10))).toEqual(frac(3, 10));
    expect(subtract(parseFrac('2 1/6'), parseFrac('1 5/6'))).toEqual(frac(1, 3));
    expect(multiply(frac(3, 4), frac(8, 9))).toEqual(frac(2, 3));
    expect(divide(parseFrac('2 1/2'), parseFrac('1 1/4'))).toEqual(frac(2));
    expect(subtract(frac(1, 4), frac(1, 2))).toEqual(frac(-1, 4));
  });

  it('converts between mixed and improper', () => {
    expect(fromMixed(2, 1, 6)).toEqual(frac(13, 6));
    expect(toMixed(frac(17, 5))).toEqual({ whole: 3, num: 2, den: 5 });
    expect(['3/2', '4/2', '3/4', '5'].map((t) => formatMixed(parseFrac(t)))).toEqual(['1 1/2', '2', '3/4', '5']);
    expect(formatFrac(parseFrac('4 3/5'))).toBe('23/5');
  });

  it('rejects zero denominators, dividing by zero and decimals', () => {
    expect(() => frac(1, 0)).toThrow(RangeError);
    expect(() => parseFrac('1/0')).toThrow(RangeError);
    expect(() => divide(frac(1, 2), frac(0))).toThrow(RangeError);
    expect(() => frac(0.5, 2)).toThrow(RangeError);
    expect(() => parseFrac('1.5')).toThrow(SyntaxError);
  });

  it('says fractions in words', () => {
    expect(spokenFraction(1, 6, 2)).toBe('2 and 1 sixth');
    expect(spokenFraction(3, 4)).toBe('3 fourths');
    expect(spokenFraction(3, 2)).toBe('3 halves');
    expect(spokenFraction(24, 36)).toBe('24 over 36');
  });
});

describe('checking answers', () => {
  const half = divideProblem('2/5', '4/15');

  it('accepts equal forms and asks for a simpler one when there is one', () => {
    expect(check(half, '3/2').kind).toBe('correct');
    expect(check(half, '1 1/2').kind).toBe('correct');
    for (const text of ['6/4', '1 2/4', '0 6/4']) expect(check(half, text).kind).toBe('correct-not-simplest');
    const two = divideProblem('5/6', '5/12');
    expect(check(two, '2').kind).toBe('correct');
    for (const text of ['2/1', '4/2', '1 2/2', '2 0/3']) expect(check(two, text).kind).toBe('correct-not-simplest');
  });

  it('doesn’t grade blank boxes or a zero bottom', () => {
    const notReady = [
      { whole: '', num: '', den: '' },
      { whole: '1', num: '1', den: '' },
      { whole: '', num: '', den: '2' },
      { whole: '', num: '3', den: '0' },
      { whole: '1', num: '1.5', den: '2' },
    ];
    for (const e of notReady) expect(checkAnswer(e, half).kind).toBe('not-ready');
  });

  it('requires the form being taught in Lessons 1 and 3', () => {
    const simple = simplifyProblem('4/10');
    expect(check(simple, '2/5').kind).toBe('correct');
    expect(check(simple, '4/10')).toMatchObject({ kind: 'wrong-form', message: expect.stringContaining('started with') });
    expect(check(simplifyProblem('8/24'), '4/12')).toMatchObject({ kind: 'wrong-form', message: expect.stringContaining('again') });

    for (const text of ['3/2', '1 1/2']) expect(check(simplifyProblem('18/12'), text).kind).toBe('correct');
    for (const text of ['9/6', '1 6/12']) expect(check(simplifyProblem('18/12'), text).kind).toBe('wrong-form');

    expect(check(toImproperProblem('3 2/3'), '11/3').kind).toBe('correct');
    expect(check(toImproperProblem('3 2/3'), '3 2/3').kind).toBe('wrong-form');
    expect(check(toMixedProblem('20/8'), '2 1/2').kind).toBe('correct');
    expect(check(toMixedProblem('20/8'), '2 4/8').kind).toBe('correct-not-simplest');
    for (const text of ['20/8', '5/2', '1 3/2']) expect(check(toMixedProblem('20/8'), text).kind).toBe('wrong-form');
  });

  it('recognizes common mistakes', () => {
    const div = divideProblem('1/2', '3/4');
    expect(hintFor(div, '3/8')).toMatch(/without flipping/);
    expect(hintFor(div, '3/2')).toMatch(/first fraction got flipped/);
    expect(hintFor(div, '8/3')).toMatch(/both fractions got flipped/);
    expect(hintFor(div, '7/9')).toBe(div.hint);
    expect(hintFor(simplifyProblem('4/10'), '2/10')).toMatch(/only one of them changed/);
    expect(hintFor(multiplyProblem('2/3', '3/5'), '0')).toMatch(/becomes 1, not 0/);
    expect(hintFor(toImproperProblem('3 2/3'), '9/3')).toMatch(/add the top/);
    expect(hintFor(unknownProblem('minus-n', '5/6', '1/3'), '7/6')).toMatch(/subtract again/);
    expect(hintFor(unknownProblem('divided-by-n', '3/4', '1/2'), '3/8')).toMatch(/divide again/);
    expect(hintFor(unknownProblem('n-plus', '1 1/4', '3 1/2', 'x'), '4 3/4')).toMatch(/added to x, so subtract/);
    expect(hintFor(unknownProblem('n-times', '1 1/2', '3 3/4'), '5 5/8')).toMatch(/Undo × by dividing/);
    // (13/6 − 11/9) ÷ 11/3
    expect(hintFor(divideThenSubtractProblem('2 1/6', '1 2/9', '3 2/3'), '17/66')).toMatch(/subtracted before dividing/);
    expect(hintFor(coverUpProblem('2 1/6', '1 2/9', '1 5/6'), '1/3')).toMatch(/found the box/);
  });

  it('gives a matching-bottoms hint when the bottoms differ', () => {
    expect(unknownProblem('n-minus', '1/4', '1/2').hint).toContain('1/2 = 2/4');
  });
});

describe('problem generator', () => {
  const lessons: FractionLessonId[] = ['simplify', 'cancel', 'mixed', 'divide', 'unknown', 'challenge'];

  it.each(lessons)('makes friendly, solvable %s problems', (lesson) => {
    const random = seededRandom(7);
    const seen = new Set<string>();
    let last: string | undefined;
    for (let i = 0; i < 2000; i++) {
      const p = generateProblem(lesson, random, last);
      expect(p.id).not.toBe(last);
      last = p.id;
      seen.add(p.id);

      expect(p.answer.num).toBeGreaterThan(0);
      expect(p.answer.num).toBeLessThanOrEqual(MAX_NUMERATOR);
      expect(p.answer.den).toBeLessThanOrEqual(MAX_DENOMINATOR);
      expect(gcd(p.answer.num, p.answer.den)).toBe(1);
      expect(check(p, p.answerText).kind).toBe('correct');
      expect(p.steps.length).toBeGreaterThan(1);
      expect(p.steps.at(-1)).toContain(p.answerText);
      expect([p.math, p.hint, ...p.steps].join()).not.toMatch(/NaN|undefined|\d\.\d|-\d/);
      for (const m of p.mistakes) expect(equals(m.value, p.answer)).toBe(false);
      expect(equals(solve(p.math, p.answer), p.answer)).toBe(true);
    }
    expect(seen.size).toBeGreaterThan(20);
  });

  /** Checks an answer against the problem's own text, independently of the builders. */
  function solve(math: string, answer: ReturnType<typeof frac>) {
    const [left, right] = math.split(' = ');
    const value = (side: string) => {
      const tokens = side.split(/ ([+−×÷]) /);
      const nums = tokens.filter((_, i) => i % 2 === 0).map((t) => (t === 'n' || t === 'x' ? answer : parseFrac(t)));
      const ops = tokens.filter((_, i) => i % 2 === 1);
      for (let i = 0; i < ops.length; ) {
        if (ops[i] === '+' || ops[i] === '−') i++;
        else {
          nums.splice(i, 2, (ops[i] === '×' ? multiply : divide)(nums[i]!, nums[i + 1]!));
          ops.splice(i, 1);
        }
      }
      return nums.slice(1).reduce((total, f, i) => (ops[i] === '+' ? add : subtract)(total, f), nums[0]!);
    };
    if (right === undefined) return value(left!);
    return equals(value(left!), value(right)) ? answer : frac(-1);
  }
});

it.each(['simplify', 'unknown'] as const)('%s practice includes improper or mixed numbers', (lesson) => {
  const random = seededRandom(11);
  const problems = Array.from({ length: 200 }, () => generateProblem(lesson, random));
  const big = problems.filter((p) => (lesson === 'simplify' ? p.answer.num > p.answer.den : /\d \d/.test(p.math)));
  expect(big.length).toBeGreaterThan(30);
  expect(big.length).toBeLessThan(170);
});

it('makes about a third of division practice mixed ÷ mixed, and finds both n and x', () => {
  const random = seededRandom(5);
  const make = (lesson: FractionLessonId) => Array.from({ length: 1000 }, () => generateProblem(lesson, random));
  const both = make('divide').filter((p) => /^\d+ \d+\/\d+ ÷ \d+ \d/.test(p.math)).length;
  expect(both).toBeGreaterThan(280);
  expect(both).toBeLessThan(400);

  const unknowns = make('unknown');
  for (const p of unknowns) {
    expect(p.math).toContain(p.letter);
    // No step or hint may talk about the other letter.
    const other = p.letter === 'x' ? /\bn\b/ : /\bx\b/;
    expect([p.ask, p.hint, ...p.steps, ...p.mistakes.map((m) => m.hint)].join(' ')).not.toMatch(other);
  }
  expect(unknowns.some((p) => p.letter === 'x' && p.math.includes('×'))).toBe(false);
  for (const text of ['n +', 'x +', 'n ×', '÷ x', '− n']) expect(unknowns.some((p) => p.math.includes(text))).toBe(true);
});

describe('lesson progress', () => {
  it('remembers solved problems and which ones needed the steps', () => {
    let all = recordLessonResult({}, 'divide', { problemId: 'a', solved: false, sawSteps: true });
    expect(all.divide).toEqual({ solved: [], practiceAgain: ['a'], extraSolved: 0 });
    all = recordLessonResult(all, 'divide', { problemId: 'a', solved: true, sawSteps: true });
    expect(all.divide).toEqual({ solved: ['a'], practiceAgain: ['a'], extraSolved: 0 });
    all = recordLessonResult(all, 'divide', { problemId: 'a', solved: true, sawSteps: false });
    expect(all.divide).toEqual({ solved: ['a'], practiceAgain: [], extraSolved: 0 });
    all = recordLessonResult(all, 'divide', { problemId: null, solved: true, sawSteps: false });
    expect(all.divide?.extraSolved).toBe(1);
  });

  it('drops malformed saved data', () => {
    expect(parseFractionLessons({ divide: { solved: ['a', 3, 'a'], practiceAgain: 'x', extraSolved: -2 }, bad: null })).toEqual({
      divide: { solved: ['a'], practiceAgain: [], extraSolved: 0 },
    });
    for (const raw of [undefined, null, 'x', []]) expect(parseFractionLessons(raw)).toEqual({});
  });
});
