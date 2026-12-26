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

/**
 * The first story finished today stays until midnight, even if new stories are added.
 * Before that, picks a story never read before, or else the one read longest ago.
 * Later dates are ignored, because a phone's clock may have been wrong.
 */
export function todaysStory<T extends { id: string }>(stories: T[], days: ReadingDays, today: string): T | undefined {
  const finished = days[today]?.map((id) => stories.find((story) => story.id === id)).find((story) => !!story);
  if (finished) return finished;
  const lastRead = (id: string) => Object.keys(days).filter((day) => day < today && days[day].includes(id)).sort().at(-1) ?? "";
  return stories.reduce<T | undefined>((best, next) => (!best || lastRead(next.id) < lastRead(best.id) ? next : best), undefined);
}

const dayBefore = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);

/** Days read in a row. Until today's reading is done, the streak up to yesterday still stands. */
export function readingStreak(days: ReadingDays, today: string) {
  const read = (day: string) => !!days[day]?.length;
  let streak = 0;
  for (let day = read(today) ? today : dayBefore(today); read(day); day = dayBefore(day)) streak++;
  return streak;
}

/** How many different stories have been finished. */
export const storiesFinished = (days: ReadingDays) => new Set(Object.values(days).flat()).size;
