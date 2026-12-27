import { render } from '@testing-library/react';
import { MathLine } from '@/components/fractions/MathLine';
import { add, divide, equals, formatMixed, frac, multiply, parseFrac, simplify, subtract } from '@/domain/fractions/fraction';
import { coverUpProblem, divideProblem, multiplyProblem, simplifyProblem, toImproperProblem, toMixedProblem, unknownProblem } from '@/domain/fractions/problems';
import { FRACTION_LESSONS, fractionLesson } from './grade5/fractionLessons';

const f = parseFrac;

describe('fraction lesson content', () => {
  it('has every practice problem with its answer', () => {
    const practice = Object.fromEntries(FRACTION_LESSONS.map((l) => [l.id, l.practice.map((p) => [p.math, p.answerText])]));
    expect(practice).toEqual({
      simplify: [['4/10', '2/5'], ['9/12', '3/4'], ['5/15', '1/3'], ['18/12', '3/2'], ['20/15', '4/3']],
      cancel: [['2/3 × 3/5', '2/5'], ['5/6 × 3/10', '1/4'], ['11/9 × 3/11', '1/3']],
      mixed: [['1 2/9', '11/9'], ['3 2/3', '11/3'], ['4 3/5', '23/5'], ['11/6', '1 5/6'], ['14/3', '4 2/3'], ['20/8', '2 1/2']],
      divide: [['1/2 ÷ 3/4', '2/3'], ['5/6 ÷ 5/12', '2'], ['3/8 ÷ 9/4', '1/6'], ['1 1/2 ÷ 2 1/4', '2/3'], ['3 1/3 ÷ 4', '5/6'], ['1 2/9 ÷ 3 2/3', '1/3'], ['3 1/2 ÷ 1 3/4', '2'], ['2 2/3 ÷ 1 1/3', '2'], ['4 1/2 ÷ 1 1/5', '3 3/4']],
      unknown: [
        ['n − 1/4 = 1/2', '3/4'],
        ['5/6 − n = 1/3', '1/2'],
        ['n ÷ 2/3 = 3/4', '1/2'],
        ['3/4 ÷ n = 1/2', '1 1/2'],
        ['n − 1 1/2 = 2 1/4', '3 3/4'],
        ['3 1/2 − n = 1 3/4', '1 3/4'],
        ['n ÷ 1 1/2 = 1 2/3', '2 1/2'],
        ['x + 1 1/4 = 3 1/2', '2 1/4'],
        ['n × 1 1/2 = 3 3/4', '2 1/2'],
        ['3 1/2 ÷ x = 1 3/4', '2'],
        ['2 1/6 − 1 2/9 ÷ n = 1 5/6', '3 2/3'],
      ],
      challenge: [['2 1/6 − 1 2/9 ÷ 3 2/3', '1 5/6']],
    });
  });

  it('gets every worked example right', () => {
    expect(simplifyProblem('6/8').answerText).toBe('3/4');
    expect(multiplyProblem('3/4', '8/9').answerText).toBe('2/3');
    expect(simplify(frac(24, 36))).toEqual(f('2/3'));
    expect(toImproperProblem('2 1/6').answerText).toBe('13/6');
    expect(toMixedProblem('17/5').answerText).toBe('3 2/5');
    expect(divideProblem('2/5', '4/15').answerText).toBe('1 1/2');
    expect(divideProblem('2 1/2', '1 1/4').answerText).toBe('2');
    expect(divideProblem('2', '1/4').answerText).toBe('8');
    // 2 1/6 − n ÷ 3 2/3 = 1 5/6
    const box = subtract(f('2 1/6'), f('1 5/6'));
    expect(box).toEqual(f('1/3'));
    const n = multiply(box, f('3 2/3'));
    expect(formatMixed(n)).toBe('1 2/9');
    expect(subtract(f('2 1/6'), divide(n, f('3 2/3')))).toEqual(f('11/6'));
    expect(coverUpProblem('2 1/6', '1 2/9', '1 5/6').answerText).toBe('3 2/3');
    expect(simplifyProblem('10/4').answerText).toBe('5/2');
    expect(unknownProblem('n-minus', '1 1/3', '2 1/6').answerText).toBe('3 1/2');
    // Whole-number trick
    expect([add(f('7'), f('3')), subtract(f('10'), f('7')), multiply(f('3'), f('4')), divide(f('12'), f('3'))].map(formatMixed)).toEqual(['10', '3', '12', '4']);
  });

  it('writes only true equalities', () => {
    const texts = FRACTION_LESSONS.flatMap((l) => [
      ...l.screens.flatMap((s) => (s.kind === 'example' ? s.steps.map((x) => x.math) : (s.math ?? []))),
      ...l.practice.flatMap((p) => p.steps),
    ]);
    let checked = 0;
    const number = '(?:\\d+ )?\\d+/\\d+|\\d+';
    for (const text of texts) {
      for (const m of text.matchAll(new RegExp(`(?<![\\d/>}] ?[+−×÷]? ?)(${number}) = (?=(${number})(?! [+−×÷]| ?left))`, 'g'))) {
        if (/[+−×÷]\s*$/.test(text.slice(0, m.index))) continue;
        expect([text, equals(f(m[1]!), f(m[2]!))]).toEqual([text, true]);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(15);
  });

  it('never shows a slash: every fraction is stacked', () => {
    for (const lesson of FRACTION_LESSONS) {
      const texts = [
        ...lesson.screens.flatMap((s) => [s.title, ...(s.kind === 'example' ? [s.math, ...s.steps.flatMap((x) => [x.say, x.math])] : [...s.lines, ...(s.math ?? [])])]),
        ...lesson.practice.flatMap((p) => [p.ask, p.math, p.answerText, p.hint, ...p.steps, ...p.mistakes.map((m) => m.hint)]),
      ];
      for (const text of texts) {
        const { container, unmount } = render(<MathLine text={text} />);
        expect(container.textContent).not.toMatch(/[/{}[\]>]/);
        unmount();
      }
    }
  });

  it('follows the lesson flow', () => {
    for (const id of ['simplify', 'cancel', 'mixed', 'divide', 'unknown']) {
      const kinds = [...new Set(fractionLesson(id)!.screens.map((s) => s.kind))];
      expect(kinds).toEqual(['explain', 'example', 'why', 'watch']);
    }
  });
});
