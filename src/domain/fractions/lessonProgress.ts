/** Saved results for one fraction lesson. */
export interface LessonProgress {
  /** Ids of lesson practice problems answered correctly. */
  solved: string[];
  /** Solved problems, or problems left behind, that needed the steps. Cleared by solving without them. */
  practiceAgain: string[];
  /** How many "More practice" problems were answered correctly. */
  extraSolved: number;
}

/** Lesson id → progress. */
export type FractionLessonsProgress = Record<string, LessonProgress>;

export const NO_LESSON_PROGRESS: LessonProgress = { solved: [], practiceAgain: [], extraSolved: 0 };

export type LessonResult =
  /** `problemId` is null for a generated "More practice" problem. */
  { problemId: string | null; solved: boolean; sawSteps: boolean };

export function recordLessonResult(all: FractionLessonsProgress, lessonId: string, { problemId, solved, sawSteps }: LessonResult): FractionLessonsProgress {
  const prev = all[lessonId] ?? NO_LESSON_PROGRESS;
  if (problemId === null) return solved ? { ...all, [lessonId]: { ...prev, extraSolved: prev.extraSolved + 1 } } : all;
  const others = (ids: string[]) => ids.filter((id) => id !== problemId);
  return {
    ...all,
    [lessonId]: {
      ...prev,
      solved: solved ? [...others(prev.solved), problemId] : prev.solved,
      practiceAgain: sawSteps ? [...others(prev.practiceAgain), problemId] : solved ? others(prev.practiceAgain) : prev.practiceAgain,
    },
  };
}

/** Accepts unknown JSON and keeps only valid records, so bad saved data never breaks the app. */
export function parseFractionLessons(raw: unknown): FractionLessonsProgress {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const strings = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === 'string'))] : []);
  const out: FractionLessonsProgress = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue;
    const v = value as Record<string, unknown>;
    const extra = v.extraSolved;
    out[id] = { solved: strings(v.solved), practiceAgain: strings(v.practiceAgain), extraSolved: typeof extra === 'number' && Number.isInteger(extra) && extra > 0 ? extra : 0 };
  }
  return out;
}
