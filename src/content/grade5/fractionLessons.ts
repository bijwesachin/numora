import type { FractionLessonId } from '@/domain/fractions/generate';
import {
  coverUpProblem,
  divideProblem,
  divideThenSubtractProblem,
  type FractionProblem,
  multiplyProblem,
  simplifyProblem,
  toImproperProblem,
  toMixedProblem,
  unknownProblem,
} from '@/domain/fractions/problems';
import type { VisualSpec } from '@/domain/visual';

/**
 * The Fraction Lab lessons. Text uses the `MathLine` markup: `3/4`, `2 1/6`, `{9>3}` for a
 * canceled number and `[[…]]` for the cover-up box. One idea per screen.
 */
export type LessonScreen =
  | { kind: 'explain' | 'why' | 'watch'; title: string; lines: string[]; math?: string[]; visual?: VisualSpec }
  /** Revealed one step at a time. */
  | { kind: 'example'; title: string; math: string; steps: { say: string; math: string }[] };

export interface FractionLesson {
  id: FractionLessonId;
  icon: string;
  title: string;
  blurb: string;
  screens: LessonScreen[];
  /** Saved progress is keyed on each problem's text, so changing one starts it fresh. */
  practice: FractionProblem[];
}

const circle = (numerator: number, denominator: number): VisualSpec => ({ kind: 'fraction-circle', numerator, denominator });

export const FRACTION_LESSONS: FractionLesson[] = [
  {
    id: 'simplify',
    icon: '✂️',
    title: 'Simplify a fraction',
    blurb: 'Same amount, smaller numbers',
    screens: [
      { kind: 'explain', title: 'Make the numbers smaller', lines: ['Divide the top and bottom by the same number.', 'The amount stays the same.'] },
      {
        kind: 'example',
        title: 'Let’s simplify one',
        math: '6/8',
        steps: [
          { say: 'What goes into both 6 and 8?', math: '2' },
          { say: 'Divide the top by 2.', math: '6 ÷ 2 = 3' },
          { say: 'Divide the bottom by 2.', math: '8 ÷ 2 = 4' },
          { say: 'Put them together.', math: '6/8 = 3/4' },
        ],
      },
      {
        kind: 'example',
        title: 'The top can be bigger',
        math: '10/4',
        steps: [
          { say: 'It works the same way. Divide both by 2.', math: '10/4 = 5/2' },
          { say: 'You can also write it as a mixed number.', math: '5/2 = 2 1/2' },
        ],
      },
      {
        kind: 'why',
        title: 'It is the same pizza',
        lines: ['The slices are bigger, so you need fewer of them.', 'You still have the same amount.'],
        math: ['6/8 = 3/4'],
        visual: { kind: 'row', items: [circle(6, 8), circle(3, 4)], separator: '=' },
      },
      { kind: 'watch', title: 'Change both numbers', lines: ['Always divide the top and the bottom.', 'If you change only one, the amount changes.'] },
    ],
    practice: [simplifyProblem('4/10'), simplifyProblem('9/12'), simplifyProblem('5/15'), simplifyProblem('18/12'), simplifyProblem('20/15')],
  },
  {
    id: 'cancel',
    icon: '❌',
    title: 'Cancel before multiplying',
    blurb: 'Make the numbers small first',
    screens: [
      { kind: 'explain', title: 'Shrink first, then multiply', lines: ['Pick any top and any bottom.', 'Divide both by the same number.', 'They can be diagonal!'] },
      {
        kind: 'example',
        title: 'Let’s cancel',
        math: '3/4 × 8/9',
        steps: [
          { say: '3 and 9 can both be divided by 3.', math: '{3>1}/4 × 8/{9>3}' },
          { say: '8 and 4 can both be divided by 4.', math: '{3>1}/{4>1} × {8>2}/{9>3}' },
          { say: 'Multiply the small numbers.', math: '1/1 × 2/3 = 2/3' },
        ],
      },
      { kind: 'why', title: 'It is simplifying early', lines: ['Multiply first and you get big numbers.', 'You can simplify at the end, but it is more work.'], math: ['3/4 × 8/9 = 24/36', '24/36 = 2/3'] },
      { kind: 'watch', title: 'One top with one bottom', lines: ['Never cancel two tops.', 'Never cancel two bottoms.'] },
      { kind: 'watch', title: 'Only when you multiply', lines: ['Never cancel across + or −.'], math: ['3/4 + 8/9', 'No canceling here!'] },
      { kind: 'watch', title: 'It becomes 1, not 0', lines: ['A number divided by itself is 1.'], math: ['3 ÷ 3 = 1', '{3>1}/4'] },
    ],
    practice: [multiplyProblem('2/3', '3/5'), multiplyProblem('5/6', '3/10'), multiplyProblem('11/9', '3/11')],
  },
  {
    id: 'mixed',
    icon: '🍕',
    title: 'Mixed numbers and improper fractions',
    blurb: 'Two ways to write the same amount',
    screens: [
      { kind: 'explain', title: 'Mixed to improper', lines: ['Multiply the whole number by the bottom.', 'Add the top.', 'Keep the bottom.'] },
      {
        kind: 'example',
        title: 'Turn a mixed number into a fraction',
        math: '2 1/6',
        steps: [
          { say: 'Multiply the whole by the bottom.', math: '2 × 6 = 12' },
          { say: 'Add the top.', math: '12 + 1 = 13' },
          { say: 'Keep the bottom.', math: '2 1/6 = 13/6' },
        ],
      },
      { kind: 'explain', title: 'Improper to mixed', lines: ['Divide the top by the bottom.', 'What is left over is the new top.'] },
      {
        kind: 'example',
        title: 'Turn a fraction into a mixed number',
        math: '17/5',
        steps: [
          { say: 'How many 5s fit in 17?', math: '17 ÷ 5 = 3, with 2 left over' },
          { say: '3 is the whole number. 2 is the new top.', math: '17/5 = 3 2/5' },
        ],
      },
      {
        kind: 'why',
        title: 'Count the slices',
        lines: ['Cut 2 pizzas into sixths. That is 12 slices.', 'Add 1 more slice. Now you have 13 slices.'],
        math: ['2 1/6 = 13/6'],
        visual: { kind: 'row', items: [circle(6, 6), circle(6, 6), circle(1, 6)] },
      },
      { kind: 'watch', title: 'The bottom stays the same', lines: ['The size of the slices does not change.', 'So keep the same bottom number.'] },
    ],
    practice: [toImproperProblem('1 2/9'), toImproperProblem('3 2/3'), toImproperProblem('4 3/5'), toMixedProblem('11/6'), toMixedProblem('14/3'), toMixedProblem('20/8')],
  },
  {
    id: 'divide',
    icon: '🔄',
    title: 'Divide fractions',
    blurb: 'Keep, Change, Flip',
    screens: [
      { kind: 'explain', title: 'Keep, Change, Flip', lines: ['Keep the first fraction.', 'Change ÷ to ×.', 'Flip the second fraction.'] },
      {
        kind: 'example',
        title: 'Let’s divide',
        math: '2/5 ÷ 4/15',
        steps: [
          { say: 'Keep, change, flip.', math: '2/5 × 15/4' },
          { say: 'Cancel 2 and 4 by 2.', math: '{2>1}/5 × 15/{4>2}' },
          { say: 'Cancel 15 and 5 by 5.', math: '{2>1}/{5>1} × {15>3}/{4>2}' },
          { say: 'Multiply.', math: '3/2 = 1 1/2' },
        ],
      },
      {
        kind: 'example',
        title: 'Now with mixed numbers',
        math: '2 1/2 ÷ 1 1/4',
        steps: [
          { say: 'Make improper fractions first.', math: '5/2 ÷ 5/4' },
          { say: 'Keep, change, flip.', math: '5/2 × 4/5' },
          { say: 'Cancel 5 and 5. Cancel 4 and 2.', math: '{5>1}/{2>1} × {4>2}/{5>1}' },
          { say: 'Multiply.', math: '2/1 = 2' },
        ],
      },
      {
        kind: 'why',
        title: 'How many fit?',
        lines: ['This asks: how many quarters are in 2 pizzas?', 'Each pizza has 4 quarters. So there are 8.'],
        math: ['2 ÷ 1/4 = 2 × 4 = 8'],
        visual: { kind: 'row', items: [circle(4, 4), circle(4, 4)] },
      },
      { kind: 'watch', title: 'Flip only the second one', lines: ['The first fraction stays the same.'], math: ['2/5 ÷ 4/15 = 2/5 × 15/4'] },
      { kind: 'watch', title: 'Flip before you cancel', lines: ['Do not cancel while you still see ÷.', 'Flip first. Then cancel.'] },
      { kind: 'watch', title: 'Mixed numbers go first', lines: ['Change mixed numbers to improper fractions.', 'Then keep, change, flip.'] },
    ],
    practice: [
      divideProblem('1/2', '3/4'),
      divideProblem('5/6', '5/12'),
      divideProblem('3/8', '9/4'),
      divideProblem('1 1/2', '2 1/4'),
      divideProblem('3 1/3', '4'),
      divideProblem('1 2/9', '3 2/3'),
      divideProblem('3 1/2', '1 3/4'),
      divideProblem('2 2/3', '1 1/3'),
      divideProblem('4 1/2', '1 1/5'),
    ],
  },
  {
    id: 'unknown',
    icon: '🕵️',
    title: 'Find the unknown number n',
    blurb: 'Try whole numbers first',
    screens: [
      { kind: 'explain', title: 'Try an easy problem first', lines: ['Not sure what to do?', 'Use whole numbers in the same places.', 'Then do the same thing with the fractions.'] },
      { kind: 'explain', title: 'When you see + or ×', lines: ['Undo it with the opposite.', 'See +? Subtract.', 'See ×? Divide.'], math: ['n + 3 = 10,  so  n = 7', 'n × 4 = 12,  so  n = 3'] },
      { kind: 'explain', title: 'When you see −', lines: ['n comes first? Add.', 'n comes second? Subtract.'], math: ['n − 3 = 7,  so  n = 10', '10 − n = 7,  so  n = 3'] },
      { kind: 'explain', title: 'When you see ÷', lines: ['n comes first? Multiply.', 'n comes second? Divide.'], math: ['n ÷ 4 = 3,  so  n = 12', '12 ÷ n = 3,  so  n = 4'] },
      { kind: 'explain', title: 'n or x? Same idea', lines: ['Any letter can be the unknown number.', 'x is a letter. × means multiply.'], math: ['x + 3 = 10,  so  x = 7'] },
      {
        kind: 'example',
        title: 'Now with mixed numbers',
        math: 'n − 1 1/3 = 2 1/6',
        steps: [
          { say: 'n comes first, before −. So add.', math: 'n = 2 1/6 + 1 1/3' },
          { say: 'Use improper fractions.', math: 'n = 13/6 + 4/3' },
          { say: 'Make the bottoms match.', math: 'n = 13/6 + 8/6 = 21/6' },
          { say: 'Simplify. Then write a mixed number.', math: 'n = 7/2 = 3 1/2' },
        ],
      },
      {
        kind: 'example',
        title: 'Cover it with a box',
        math: '2 1/6 − n ÷ 3 2/3 = 1 5/6',
        steps: [
          { say: 'Cover the part with n.', math: '2 1/6 − [[n ÷ 3 2/3]] = 1 5/6' },
          { say: 'The box comes after −. So subtract.', math: '[[]] = 2 1/6 − 1 5/6' },
          { say: 'Use improper fractions.', math: '[[]] = 13/6 − 11/6 = 2/6 = 1/3' },
          { say: 'Uncover the box.', math: 'n ÷ 3 2/3 = 1/3' },
          { say: 'n comes first, before ÷. So multiply.', math: 'n = 1/3 × 11/3 = 11/9' },
          { say: 'Write it as a mixed number.', math: 'n = 1 2/9' },
        ],
      },
      { kind: 'why', title: 'You are undoing it', lines: ['Take 3 away from n and 7 is left.', 'Put the 3 back to find n.'], math: ['n − 3 = 7', 'n = 7 + 3 = 10'] },
      { kind: 'watch', title: 'When n comes second', lines: ['n after −? Subtract again.', 'n after ÷? Divide again.'], math: ['10 − n = 7,  so  n = 10 − 7', '12 ÷ n = 3,  so  n = 12 ÷ 3'] },
    ],
    practice: [
      unknownProblem('n-minus', '1/4', '1/2'),
      unknownProblem('minus-n', '5/6', '1/3'),
      unknownProblem('n-divided', '2/3', '3/4'),
      unknownProblem('divided-by-n', '3/4', '1/2'),
      unknownProblem('n-minus', '1 1/2', '2 1/4'),
      unknownProblem('minus-n', '3 1/2', '1 3/4'),
      unknownProblem('n-divided', '1 1/2', '1 2/3'),
      unknownProblem('n-plus', '1 1/4', '3 1/2', 'x'),
      unknownProblem('n-times', '1 1/2', '3 3/4'),
      unknownProblem('divided-by-n', '3 1/2', '1 3/4', 'x'),
      coverUpProblem('2 1/6', '1 2/9', '1 5/6'),
    ],
  },
  {
    id: 'challenge',
    icon: '🏆',
    title: 'Unit Challenge',
    blurb: 'Use everything you learned',
    screens: [{ kind: 'explain', title: 'Divide before you subtract', lines: ['Some problems have − and ÷.', 'Always do ÷ first.'], math: ['10 − 6 ÷ 2', '10 − 3 = 7'] }],
    practice: [divideThenSubtractProblem('2 1/6', '1 2/9', '3 2/3')],
  },
];

export function fractionLesson(id: string | undefined): FractionLesson | undefined {
  return FRACTION_LESSONS.find((l) => l.id === id);
}
