import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Story } from "./story";

const root = path.join(process.cwd(), "seed", "storybooks");

/** Reads the storybooks committed in seed/. Makes no Sarvam calls. */
export async function getSeedStories(): Promise<Story[]> {
  const entries = await readdir(root, { withFileTypes: true });
  const ids = entries.filter((e) => e.isDirectory()).map((e) => e.name).sort();
  return Promise.all(
    ids.map(async (id) => JSON.parse(await readFile(path.join(root, id, "story.json"), "utf8")) as Story),
  );
}

/** A sample translation committed in seed/translations, or null. Its narration is in public/translations. Makes no Sarvam calls. */
export async function getSeedTranslation(id: string): Promise<(Story & { translationOf: string }) | null> {
  if (!/^[a-f0-9]{32}$/.test(id)) return null;
  try {
    return JSON.parse(await readFile(path.join(process.cwd(), "seed", "translations", `${id}.json`), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
