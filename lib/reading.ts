// What a child has read, kept only in this phone's browser. Used for today's story and the streak.
const KEY = "talekeeper-reading";

/** Story ids finished on each Indian date, for example {"2026-12-25": ["sher-aur-khargosh"]}. */
export type ReadingDays = Record<string, string[]>;

/** The date in India, so a new story comes at midnight IST. */
export const indianDate = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);

/** Browsers can block storage, for example in some private windows. Reading must still work then. */
export function loadReading(): string {
  try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; }
}

export function parseReading(saved: string): ReadingDays {
  try {
    const days: unknown = JSON.parse(saved || "{}");
    if (!days || typeof days !== "object") return {};
    return Object.fromEntries(Object.entries(days).filter(([, ids]) => Array.isArray(ids)));
  } catch { return {}; }
}

/** Remembers that a story was finished today. Finishing it twice counts once. */
export function markRead(id: string) {
  const days = parseReading(loadReading());
  const today = indianDate();
  if (days[today]?.includes(id)) return;
  try { localStorage.setItem(KEY, JSON.stringify({ ...days, [today]: [...(days[today] ?? []), id] })); } catch { /* Not remembered. */ }
}

const PICK_KEY = "talekeeper-tomorrow";
/** The story a child chose, and the Indian date they chose it on. */
export type Pick = { id: string; on: string };

export function loadPick(): string {
  try { return localStorage.getItem(PICK_KEY) ?? ""; } catch { return ""; }
}

export function parsePick(saved: string): Pick | null {
  try {
    const { id, on } = JSON.parse(saved || "{}") ?? {};
    return typeof id === "string" && typeof on === "string" ? { id, on } : null;
  } catch { return null; }
}

export function savePick(id: string) {
  try { localStorage.setItem(PICK_KEY, JSON.stringify({ id, on: indianDate() } satisfies Pick)); } catch { /* Not remembered. */ }
}

type Likes<T> = (story: T) => boolean;

/** Never-read stories first, then the ones read longest ago. Liked ones win a tie. Later dates are ignored, because a phone's clock may have been wrong. */
function inOrder<T extends { id: string }>(stories: T[], days: ReadingDays, before: string, likes: Likes<T>): T[] {
  const lastRead = (id: string) => Object.keys(days).filter((day) => day < before && days[day].includes(id)).sort().at(-1) ?? "";
  const ranked = stories.map((story) => ({ story, last: lastRead(story.id), liked: likes(story) }));
  return ranked.sort((a, b) => (a.last === b.last ? Number(b.liked) - Number(a.liked) : a.last < b.last ? -1 : 1)).map(({ story }) => story);
}

/**
 * The first story finished today stays until midnight, even if new stories are added.
 * Before that, it's the one the child picked on an earlier day and hasn't read since, or else the first in order.
 */
export function todaysStory<T extends { id: string }>(stories: T[], days: ReadingDays, today: string, pick: Pick | null = null, likes: Likes<T> = () => true): T | undefined {
  const finished = days[today]?.map((id) => stories.find((story) => story.id === id)).find((story) => !!story);
  if (finished) return finished;
  const waiting = pick && pick.on < today && !Object.keys(days).some((day) => day > pick.on && day < today && days[day].includes(pick.id));
  return (waiting && stories.find((story) => story.id === pick.id)) || inOrder(stories, days, today, likes)[0];
}

/** Two stories for a child to choose between for tomorrow. The first is the one they'd get anyway. */
export const tomorrowsChoices = <T extends { id: string }>(stories: T[], days: ReadingDays, today: string, likes: Likes<T>): T[] => inOrder(stories, days, dayAfter(today), likes).slice(0, 2);

const shift = (day: string, by: number) => new Date(Date.parse(`${day}T00:00:00Z`) + by * 86_400_000).toISOString().slice(0, 10);
const dayBefore = (day: string) => shift(day, -1);
const dayAfter = (day: string) => shift(day, 1);

/** Days read in a row. Until today's reading is done, the streak up to yesterday still stands. */
export function readingStreak(days: ReadingDays, today: string) {
  const read = (day: string) => !!days[day]?.length;
  let streak = 0;
  for (let day = read(today) ? today : dayBefore(today); read(day); day = dayBefore(day)) streak++;
  return streak;
}

/** How many different stories have been finished. */
export const storiesFinished = (days: ReadingDays) => new Set(Object.values(days).flat()).size;
