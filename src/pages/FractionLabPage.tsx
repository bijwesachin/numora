import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/app/AppShell';
import { LessonPlayer } from '@/components/fractions/LessonPlayer';
import { ProgressBar } from '@/components/ProgressBar';
import { FRACTION_LESSONS, fractionLesson } from '@/content/grade5/fractionLessons';
import { useProgressStore } from '@/state/progressStore';
import { NotFoundPage } from './NotFoundPage';

/** All fraction lessons with how far along each one is. */
export function FractionLabPage() {
  const progress = useProgressStore((s) => s.fractionLessons);
  return (
    <div>
      <PageHeader back={{ href: '/topics/fractions', label: 'Fractions' }} title="🍕 Fraction Lab" subtitle="One small step at a time." />
      <ol className="grid gap-3 sm:grid-cols-2">
        {FRACTION_LESSONS.map((lesson) => {
          const saved = progress[lesson.id];
          const solved = lesson.practice.filter((p) => saved?.solved.includes(p.id)).length;
          const again = lesson.practice.filter((p) => saved?.practiceAgain.includes(p.id)).length;
          const total = lesson.practice.length;
          return (
            <li key={lesson.id}>
              <Link to={`/fractions/${lesson.id}`} className="flex h-full flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 transition hover:shadow-md hover:ring-slate-300">
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amber-50 text-2xl">
                    {lesson.icon}
                  </span>
                  <div>
                    <h2 className="text-lg leading-tight font-semibold">{lesson.title}</h2>
                    <p className="text-slate-600">{lesson.blurb}</p>
                  </div>
                </div>
                <div className="mt-auto">
                  <ProgressBar label={`${solved} of ${total} solved`} value={(100 * solved) / total} barClass="bg-amber-500" />
                </div>
                {(solved === total || again > 0 || !!saved?.extraSolved) && (
                  <p className="flex flex-wrap gap-x-3 text-sm text-slate-600">
                    {solved === total && <span className="font-medium text-emerald-700">⭐ Done</span>}
                    {again > 0 && <span className="font-medium text-rose-700">{again} to try again</span>}
                    {!!saved?.extraSolved && <span>{saved.extraSolved} extra solved</span>}
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function FractionLessonPage() {
  const lesson = fractionLesson(useParams().lessonId);
  if (!lesson) return <NotFoundPage />;
  const number = FRACTION_LESSONS.indexOf(lesson);
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader back={{ href: '/fractions', label: 'Fraction Lab' }} title={`${lesson.icon} ${lesson.title}`} />
      <LessonPlayer key={lesson.id} lesson={lesson} nextLesson={FRACTION_LESSONS[number + 1]} />
    </div>
  );
}
