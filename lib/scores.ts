import type { QuizQuestion } from "./story";

// Each story's answers, kept only in this phone's browser. Stars are counted from them.
const KEY = "talekeeper-quiz";

/** One question: whether it was right the first time, and whether it has ever been right. */
export type Result = { measures?: QuizQuestion["measures"]; first: boolean; best: boolean };
/** The results of each story id. */
export type Scores = Record<string, Result[]>;

/** Stars needed before a child picks tomorrow's story. Two stories earn at least 4 and at most 8. */
export const PICK_STARS = 6;

/** Browsers can block storage, for example in some private windows. The quiz must still work then. */
export function loadScores(): string {
  try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; }
}

/** Reads one story. Before stars, a story had only [right, questions], which counts as two questions here. */
function results(saved: unknown): Result[] | null {
  if (!Array.isArray(saved) || !saved.length) return null;
  if (saved.length === 2 && saved.every(Number.isInteger)) {
    const [right, questions] = saved;
    return right >= 0 && right <= questions ? [0, 1].map((i) => ({ first: i < right, best: i < right })) : null;
  }
  return saved.every((one) => typeof one?.first === "boolean" && typeof one.best === "boolean") ? saved : null;
}

/** Damaged entries are left out. */
export function parseScores(saved: string): Scores {
  try {
    return Object.fromEntries(Object.entries(JSON.parse(saved || "{}") ?? {}).flatMap(([id, one]) => {
      const story = results(one);
      return story ? [[id, story]] : [];
    }));
  } catch { return {}; }
}

/** 2 for a right answer and 1 for trying. */
export const starsFor = (story: { best: boolean }[]) => story.reduce((sum, { best }) => sum + (best ? 2 : 1), 0);
/** Each story counts once, with its best answers. */
export const totalStars = (scores: Scores) => Object.values(scores).reduce((sum, story) => sum + starsFor(story), 0);

/** Remembers a finished story check. Playing again can raise a story's stars but never lowers them. */
export function saveScore(id: string, answers: { right: boolean; measures?: QuizQuestion["measures"] }[]) {
  const scores = parseScores(loadScores());
  const before = Object.hasOwn(scores, id) ? scores[id] : [];
  const story = answers.map(({ right, measures }, i): Result => ({
    ...(measures && { measures }),
    // Scores from before stars don't say which question was right, so this is the first real answer.
    first: before[i]?.measures ? before[i].first : right,
    best: right || !!before[i]?.best,
  }));
  try { localStorage.setItem(KEY, JSON.stringify({ ...scores, [id]: story })); } catch { /* Not remembered. */ }
}
