import type { QuizQuestion } from "./story";

// Each story's answers, kept only in this phone's browser. Stars are counted from them.
const KEY = "talekeeper-quiz";

/** One question: whether it was right the first time, and whether it has ever been right. */
export type Result = { measures?: QuizQuestion["measures"]; first: boolean; best: boolean };
/** `floor` is the stars a story had from before each answer was kept. We don't know which questions those were for. */
type StoryResults = { asked: Result[]; floor?: number };
/** The results of each story id. */
export type Scores = Record<string, StoryResults>;

/** Stars needed before a child picks tomorrow's story. Two stories earn at least 4 and at most 8. */
export const PICK_STARS = 6;

/** Browsers can block storage, for example in some private windows. The quiz must still work then. */
export function loadScores(): string {
  try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; }
}

/** Reads one story. Before stars, a story had only [right, questions], which counts as up to two right answers. */
function results(saved: unknown): StoryResults | null {
  if (Array.isArray(saved)) {
    if (saved.length !== 2 || !saved.every(Number.isInteger)) return null;
    const [right, questions] = saved;
    return right >= 0 && right <= questions ? { asked: [], floor: 2 + Math.min(right, 2) } : null;
  }
  const { asked, floor } = (saved ?? {}) as Partial<StoryResults>;
  if (!Array.isArray(asked) || !asked.every((one) => typeof one?.first === "boolean" && typeof one.best === "boolean")) return null;
  const old = floor === 2 || floor === 3 || floor === 4;
  return asked.length || old ? { asked, ...(old && { floor }) } : null;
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
export const totalStars = (scores: Scores) => Object.values(scores).reduce((sum, { asked, floor = 0 }) => sum + Math.max(floor, starsFor(asked)), 0);

/** Remembers a finished story check. Playing again can raise a story's stars but never lowers them. */
export function saveScore(id: string, answers: { right: boolean; measures?: QuizQuestion["measures"] }[]) {
  const scores = parseScores(loadScores());
  const before = Object.hasOwn(scores, id) ? scores[id] : { asked: [] };
  const asked = answers.map(({ right, measures }, i): Result => ({
    ...(measures && { measures }),
    first: before.asked[i]?.first ?? right,
    best: right || !!before.asked[i]?.best,
  }));
  try { localStorage.setItem(KEY, JSON.stringify({ ...scores, [id]: { ...before, asked } })); } catch { /* Not remembered. */ }
}
