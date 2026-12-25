import "server-only";
import { EXTENSIONS } from "./recording";
import { deleteStored, readStored } from "./store";

type StoredFile = { pathname: string; uploadedAt: Date };

const HOUR_MS = 60 * 60 * 1000;
/** How long an unsaved book can still be saved. */
const SAVE_WITHIN_MS = 24 * HOUR_MS;
/** Deleting starts an hour after saving stops. A request lasts minutes, so a save and a clean-up can never overlap. */
const DELETE_AFTER_MS = SAVE_WITHIN_MS + HOUR_MS;
/** Whether an unsaved book is too old to save. Such a book must not be narrated either, because nobody could keep it. */
export const expired = (book: { createdAt: string }) => !(Date.now() - Date.parse(book.createdAt) < SAVE_WITHIN_MS);
/** Keeps one clean-up short. Anything left waits for the next one. */
const MOST_AT_ONCE = 50;

// Only the exact names the app writes. Anything else in these folders isn't ours to delete.
const RECORDING = new RegExp(`^recordings/recording-[A-Za-z0-9-]+\\.(?:${[...new Set(Object.values(EXTENSIONS))].join("|")})$`);
const UNSAVED = /^(?:transcripts\/([a-f0-9]{32})\/(?:job|transcript)\.json|storybooks\/([a-f0-9]{32})\/(?:(?:state|draft|narration)\.json|[a-f0-9]{64}\.mp3))$/;

/**
 * Finds recordings and unsaved books that were left more than 25 hours ago. `files` must be everything in the store.
 * Saved stories use the narration in their storybooks folder, so those folders are never included.
 */
export function abandoned(files: StoredFile[], now = Date.now()): { story: string | null; names: string[] }[] {
  const saved = new Set(files.map((file) => file.pathname.match(/^stories\/([a-f0-9]{32})\.json$/)?.[1]));
  const groups = new Map<string, { story: string | null; names: string[]; latest: number }>();
  for (const { pathname, uploadedAt } of files) {
    const match = pathname.match(UNSAVED);
    const story = match?.[1] ?? match?.[2] ?? null;
    if (!story && !RECORDING.test(pathname)) continue;
    if (story && saved.has(story)) continue;
    const group = groups.get(story ?? pathname) ?? { story, names: [], latest: 0 };
    group.names.push(pathname);
    group.latest = Math.max(group.latest, uploadedAt.getTime());
    groups.set(story ?? pathname, group);
  }
  return [...groups.values()].filter((group) => now - group.latest > DELETE_AFTER_MS).map(({ story, names }) => ({ story, names }));
}

/** Deletes what was abandoned. Each story is checked again first, in case the list is out of date. */
export async function cleanUp(files: StoredFile[]) {
  for (const { story, names } of abandoned(files).slice(0, MOST_AT_ONCE)) {
    if (story && (await readStored(`stories/${story}.json`))) continue;
    await deleteStored(names);
    console.log("Abandoned files deleted:", names.length);
  }
}
