import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Story } from "./story";

const root = path.join(process.cwd(), "seed", "storybooks");

/** Reads the storybooks committed in seed/. Makes no Sarvam calls. */
export async function getSeedStories(): Promise<Story[]> {
  const entries = await readdir(root, { withFileTypes: true });
  const ids = entries.filter((e) => e.isDirectory()).map((e) => e.name).sort();
  const stories = await Promise.all(
    ids.map(async (id) => JSON.parse(await readFile(path.join(root, id, "story.json"), "utf8")) as Story),
  );
  // The first five are ready in the main languages, so a new visitor gets one of those. The newer ones (#248) follow.
  const newer = ({ createdAt }: Story) => Number(createdAt >= "2026-12-29");
  return stories.sort((a, b) => newer(a) - newer(b));
}

/** A sample translation committed in seed/translations, or null. Its narration is in Vercel Blob. Makes no Sarvam calls. */
export async function getSeedTranslation(id: string): Promise<(Story & { translationOf: string }) | null> {
  if (!/^[a-f0-9]{32}$/.test(id)) return null;
  try {
    return JSON.parse(await readFile(path.join(process.cwd(), "seed", "translations", `${id}.json`), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

const blobImage = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/[^?#]+\.webp$/;
export type PagePicture = { src: string; alt: string };

/** Optional, ordered artwork beside a seed book. Translations share its page breaks. */
export async function samplePictures(story: Story): Promise<PagePicture[] | undefined> {
  if (!story.sample || !/^[a-z0-9-]+$/.test(story.id)) return;
  try {
    const pictures = JSON.parse(await readFile(path.join(root, story.id, "illustrations.json"), "utf8"));
    if (Array.isArray(pictures) && pictures.length === story.pages.length && pictures.every((item) =>
      typeof item?.src === "string" && blobImage.test(item.src)
      && typeof item.alt === "string" && item.alt.trim())) return pictures;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT" && !(error instanceof SyntaxError)) throw error;
  }
}
