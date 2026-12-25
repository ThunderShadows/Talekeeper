// What a child has read, kept only in this phone's browser. Used for today's story, and ready for the streak (#20).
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
 * Picks a story never read before, or else the one read longest ago.
 * Only looks at earlier days, so the choice stays the same after today's story is finished.
 */
export function todaysStory<T extends { id: string }>(stories: T[], days: ReadingDays, today: string): T | undefined {
  const lastRead = (id: string) => Object.keys(days).filter((day) => day < today && days[day].includes(id)).sort().at(-1) ?? "";
  return stories.reduce<T | undefined>((best, next) => (!best || lastRead(next.id) < lastRead(best.id) ? next : best), undefined);
}
