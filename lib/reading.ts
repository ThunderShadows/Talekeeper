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

/** Returns false if the phone couldn't keep it, so the app never promises a story it will forget. */
export function savePick(id: string): boolean {
  try {
    localStorage.setItem(PICK_KEY, JSON.stringify({ id, on: indianDate() } satisfies Pick));
    return true;
  } catch { return false; }
}

/** The story picked before this day and not read since, or undefined. */
const waitingOn = (day: string, pick: Pick | null, days: ReadingDays) =>
  pick && pick.on < day && !Object.keys(days).some((read) => read > pick.on && read < day && days[read].includes(pick.id)) ? pick.id : undefined;
/** What the child will find tomorrow because they picked it. */
export const pickForTomorrow = (pick: Pick | null, days: ReadingDays, today: string) => waitingOn(dayAfter(today), pick, days);

/** A higher number wins a tie. */
type Likes<T> = (story: T) => boolean | number;

/** Never-read stories first, then the ones read longest ago. Better liked ones win a tie. Later dates are ignored, because a phone's clock may have been wrong. */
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
  const waiting = waitingOn(today, pick, days);
  return stories.find((story) => story.id === waiting) ?? inOrder(stories, days, today, likes)[0];
}

/** The way on after a story: one they haven't read today. The book they chose for tomorrow waits, unless it's the only one left. */
export function nextStory<T extends { id: string }>(stories: T[], days: ReadingDays, today: string, pick: Pick | null, likes: Likes<T>): T | undefined {
  const unread = stories.filter(({ id }) => !days[today]?.includes(id));
  const waiting = pickForTomorrow(pick, days, today);
  const others = unread.filter(({ id }) => id !== waiting);
  return inOrder(others.length ? others : unread, days, today, likes)[0];
}

/** Two stories for a child to choose between for tomorrow. The one they'd get anyway is always there, and an earlier pick still waiting is that one. */
export function tomorrowsChoices<T extends { id: string }>(stories: T[], days: ReadingDays, today: string, pick: Pick | null, likes: Likes<T>): T[] {
  const [first, second, ...rest] = inOrder(stories, days, dayAfter(today), likes);
  const waiting = rest.find((story) => story.id === pickForTomorrow(pick, days, today));
  return (waiting ? [waiting, first] : [first, second]).filter((story) => !!story);
}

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

/** How big the streak's flame is: 0 to start, 1 from 3 days and 2 from 7. */
export const flameSize = (streak: number) => (streak >= 7 ? 2 : streak >= 3 ? 1 : 0);
