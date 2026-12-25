import type { Story } from "./story";

// The family's stories, kept only in this phone's browser. There are no logins, so a list on the server would show every family's stories to everyone.
const KEY = "talekeeper-shelf";

export type ShelfItem = Pick<Story, "id" | "title" | "language" | "teller" | "sample">;

export const shelfItem = ({ id, title, language, teller, sample }: ShelfItem): ShelfItem => ({ id, title, language, teller, sample });

/** Browsers can block storage, for example in some private windows. Reading must still work then. */
export function loadShelf(): string {
  try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; }
}

/** Oldest first. Damaged entries are left out. */
export function parseShelf(saved: string): ShelfItem[] {
  try {
    const items: unknown = JSON.parse(saved || "[]");
    if (!Array.isArray(items)) return [];
    return items.filter((item) => [item?.id, item?.title, item?.language, item?.teller?.name].every((value) => typeof value === "string"));
  } catch { return []; }
}

/** Puts a saved story on this phone's shelf. Adding it twice keeps one. */
export function addToShelf(story: ShelfItem) {
  const items = parseShelf(loadShelf());
  if (items.some(({ id }) => id === story.id)) return;
  try { localStorage.setItem(KEY, JSON.stringify([...items, shelfItem(story)])); } catch { /* Not remembered. */ }
}
