import "server-only";
import { deleteStored, readStored } from "./store";

type StoredFile = { pathname: string; uploadedAt: Date };

/** The recording screen can't reopen an unsaved book, so after a day nobody can be using it. */
const KEEP_MS = 24 * 60 * 60 * 1000;
/** Keeps one clean-up short. Anything left waits for the next one. */
const MOST_AT_ONCE = 50;

/**
 * Finds recordings and unsaved books that were left more than a day ago. `files` must be everything in the store.
 * Saved stories use the narration in their storybooks folder, so those folders are never included.
 */
export function abandoned(files: StoredFile[], now = Date.now()): { story: string | null; names: string[] }[] {
  const saved = new Set(files.map((file) => file.pathname.match(/^stories\/([a-f0-9]{32})\.json$/)?.[1]));
  const groups = new Map<string, { story: string | null; names: string[]; latest: number }>();
  for (const { pathname, uploadedAt } of files) {
    const story = pathname.match(/^(?:transcripts|storybooks)\/([a-f0-9]{32})\/[^/]+$/)?.[1] ?? null;
    if (!story && !/^recordings\/recording-[^/]+$/.test(pathname)) continue;
    if (story && saved.has(story)) continue;
    const group = groups.get(story ?? pathname) ?? { story, names: [], latest: 0 };
    group.names.push(pathname);
    group.latest = Math.max(group.latest, uploadedAt.getTime());
    groups.set(story ?? pathname, group);
  }
  return [...groups.values()].filter((group) => now - group.latest > KEEP_MS).map(({ story, names }) => ({ story, names }));
}

/** Deletes what was abandoned. Each story is checked again first, in case it was saved a moment ago. */
export async function cleanUp(files: StoredFile[]) {
  for (const { story, names } of abandoned(files).slice(0, MOST_AT_ONCE)) {
    if (story && (await readStored(`stories/${story}.json`))) continue;
    await deleteStored(names);
    console.log("Abandoned files deleted:", names.length);
  }
}
