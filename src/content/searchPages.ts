import type { SearchPageEntry } from '@/domain/search';
import { FRACTION_LESSONS, type FractionLesson } from './grade5/fractionLessons';

/** Other words a student might type for each fraction lesson. */
const LESSON_KEYWORDS: Record<FractionLesson['id'], string> = {
  simplify: 'simplifying reduce lowest terms simplest form equal proper improper fractions',
  cancel: 'cancelling canceling cross cancel multiplication multiply fractions times',
  mixed: 'convert whole number remainder proper fraction',
  divide: 'division dividing kcf reciprocal invert mixed improper numbers',
  unknown: 'equation equations solve for n x variable missing number algebra mixed fractions',
  challenge: 'fractions order of operations pemdas mixed numbers hard',
};

function lessonText({ screens, practice }: FractionLesson): string {
  return [...screens.flatMap((s) => [s.title, ...(s.kind === 'example' ? [s.math] : s.lines)]), ...practice.map((p) => `${p.ask} ${p.math}`)].join(' ');
}

/** Lessons and tools that aren't flashcard topics, so search can find them too. */
export const SEARCH_PAGES: SearchPageEntry[] = [
  { id: 'fraction-lab', href: '/fractions', icon: '🍕', title: 'Fraction Lab', subtitle: 'Short lessons with step-by-step examples', keywords: 'fractions lessons practice', text: '' },
  ...FRACTION_LESSONS.map((l) => ({
    id: `fraction-lab-${l.id}`,
    href: `/fractions/${l.id}`,
    icon: l.icon,
    title: l.title,
    subtitle: `Fraction Lab › ${l.blurb}`,
    keywords: LESSON_KEYWORDS[l.id],
    text: lessonText(l),
  })),
  { id: 'times-table-lab', href: '/times-tables', icon: '⚡', title: 'Times Table Lab', subtitle: 'Memorize every fact up to 15 × 15', keywords: 'times tables multiplication facts chart practice', text: '' },
  { id: 'fact-sprint', href: '/times-tables?tab=sprint', icon: '⚡', title: 'Fact Sprint', subtitle: 'Times Table Lab › Speed game', keywords: 'times tables multiplication facts timed game', text: '' },
  { id: 'daily-quiz', href: '/quiz', icon: '📅', title: 'Daily Quiz', subtitle: '10 new questions every day', keywords: 'hint quiz test', text: '' },
  { id: 'trick-quiz', href: '/quiz?tab=tricks', icon: '🧠', title: 'Trick Quiz', subtitle: 'Daily Quiz › Times-table tricks', keywords: 'times tables multiplication', text: '' },
  { id: 'learn-a-table', href: '/quiz?tab=tables', icon: '📚', title: 'Learn a Table', subtitle: 'Daily Quiz › Learn one table by heart', keywords: 'times tables multiplication memorize', text: '' },
  { id: 'quiz-scores', href: '/quiz?tab=scores', icon: '📊', title: 'Quiz Scores', subtitle: 'Daily Quiz › Review past scores', keywords: 'results grades', text: '' },
];
