import { oftenReads } from "./genres";
import type { Progress } from "./profiles";
import { storiesFinished } from "./reading";
import { totalStars } from "./scores";
import type { QuizQuestion } from "./story";

type Measure = NonNullable<QuizQuestion["measures"]>;
/** Three choices each, so 3 of 4 by guessing happens about 1 time in 9. Fewer answers than this say nothing. */
const ENOUGH = 4;

/**
 * What a parent sees about a child, worked out from saved results alone. No AI is asked.
 * It only names strengths. A kind of question that goes badly is left out, because a few answers can't show a problem.
 */
export function parentView({ days, results }: Progress) {
  const first: Partial<Record<Measure, { right: number; asked: number }>> = {};
  for (const one of Object.values(results).flatMap(({ asked }) => asked)) {
    if (!one.measures) continue;
    const kind = first[one.measures] ??= { right: 0, asked: 0 };
    kind.asked++;
    if (one.first) kind.right++;
  }
  const strong = (Object.keys(first) as Measure[]).filter((kind) => first[kind]!.asked >= ENOUGH && first[kind]!.right / first[kind]!.asked >= 0.75);
  return {
    finished: storiesFinished(days),
    days: Object.values(days).filter((read) => read.length).length,
    stars: totalStars(results),
    strong: (["remember", "detail", "feeling"] as const).filter((kind) => strong.includes(kind)),
    often: oftenReads(days),
  };
}
