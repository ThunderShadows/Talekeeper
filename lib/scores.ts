// Each story's best quiz score, kept only in this phone's browser.
const KEY = "talekeeper-quiz";

/** Right answers and questions for each story id, for example {"sher-aur-khargosh": [2, 3]}. */
export type Scores = Record<string, [right: number, questions: number]>;

/** Browsers can block storage, for example in some private windows. The quiz must still work then. */
export function loadScores(): string {
  try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; }
}

/** Damaged entries are left out. */
export function parseScores(saved: string): Scores {
  try {
    const scores: unknown = JSON.parse(saved || "{}");
    if (!scores || typeof scores !== "object") return {};
    return Object.fromEntries(Object.entries(scores).filter(([, score]) =>
      Array.isArray(score) && score.length === 2 && score.every(Number.isInteger) && score[0] >= 0 && score[0] <= score[1]));
  } catch { return {}; }
}

/** Remembers a finished quiz. Playing again can raise a story's score but never lowers it. */
export function saveScore(id: string, right: number, questions: number) {
  const scores = parseScores(loadScores());
  if (scores[id] && scores[id][0] >= right) return;
  try { localStorage.setItem(KEY, JSON.stringify({ ...scores, [id]: [right, questions] })); } catch { /* Not remembered. */ }
}

/** The best scores of every story added up. */
export function totalScore(scores: Scores) {
  return Object.values(scores).reduce((sum, [right, questions]) => ({ right: sum.right + right, questions: sum.questions + questions }), { right: 0, questions: 0 });
}
