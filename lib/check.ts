import type { QuizQuestion } from "./story";

/** The most questions a child is asked after a story. */
export const MOST_QUESTIONS = 2;

/** The two questions to ask from each sample, by position, and what each measures. Its translations keep the same order. */
const SAMPLES: Record<string, [at: number, measures: QuizQuestion["measures"]][]> = {
  "bandar-aur-magarmachh": [[1, "detail"], [2, "remember"]],
  "elephants-and-mice": [[0, "remember"], [1, "detail"]],
  "neela-siyar": [[0, "detail"], [1, "remember"]],
  punyakoti: [[0, "remember"], [1, "remember"]],
  "sher-aur-khargosh": [[0, "detail"], [1, "remember"]],
};

/** `id` is the book in the address. `at` is the question's place in the whole quiz, which spoken answers are checked by. */
export const storyCheck = (id: string, quiz: QuizQuestion[]): (QuizQuestion & { at: number })[] =>
  (Object.hasOwn(SAMPLES, id) ? SAMPLES[id] : quiz.slice(0, MOST_QUESTIONS).map((question, at) => [at, question.measures] as const))
    .filter(([at]) => quiz[at]).map(([at, measures]) => ({ ...quiz[at], measures, at }));
