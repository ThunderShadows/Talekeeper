import "server-only";
import { expired, isSaved } from "./clean-up";
import { checkNarration } from "./narrate";
import { deleteStored, readJson, readJustSaved, writeJson } from "./store";
import { getSeedStories, getSeedTranslation } from "./seed";
import { storageMode } from "./storage-mode";
import type { Story } from "./story";
import { checkStorybook } from "./storybook";
import { transcriptFile, type Transcript } from "./transcribe";

export const isStoryId = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{32}$/.test(id);

const storyFile = (id: string) => `stories/${id}.json`;

/** A finished family story, or null if it was never saved. Makes no Sarvam calls. */
export const getSavedStory = (id: string) => readJustSaved<Story>(storyFile(id), { failIfStale: true });

/** A saved family story, a sample story or a translation of either. */
export async function findStory(id: string): Promise<Story | null> {
  if (isStoryId(id)) return (await getSeedTranslation(id)) ?? (storageMode() === "none" ? null : getSavedStory(id));
  return (await getSeedStories()).find((story) => story.id === id) ?? null;
}

/** Saves a reviewed book in the shape of docs/STORY_CONTRACT.md, then deletes the raw recording. */
export async function saveStory(id: string, teller: Story["teller"]): Promise<Story | "expired" | null> {
  const earlier = await getSavedStory(id);
  if (earlier) return earlier;
  const [book, narration, source] = await Promise.all([checkStorybook(id, true), checkNarration(id), readJson<Transcript>(transcriptFile(id))]);
  // The clean-up may be about to delete an old book. Saving it then would lose the narration.
  // Only the book's own date proves that. A file that seems missing may be a slow cache, so the family can try again.
  if (book?.status === "done" && expired(book.draft)) return "expired";
  if (book?.status !== "done" || narration?.status !== "done" || !source) return null;
  const { title, language, createdAt, transcript, quiz } = book.draft;
  const story: Story = { contractVersion: 1, id, title, language, teller, createdAt, sample: false, transcript, pages: narration.pages, quiz };
  await writeJson(storyFile(id), story);
  // The book is safe now, so a failed clean-up must not look like a failed save.
  await deleteStored([source.recording]).catch((error) => console.error("Recording not deleted:", id, error));
  return story;
}

/** Deletes everything made from a recording the teller didn't want to keep. Saved stories are never touched. */
export async function discardStory(id: string): Promise<boolean> {
  const [source, narration] = await Promise.all([readJson<Transcript>(transcriptFile(id)), checkNarration(id)]);
  const audio = narration?.status === "done" ? narration.pages.filter((page) => page.audio).map((page) => page.audio.split(/[/=]/).pop()!) : [];
  // Save may have succeeded even if its response was lost. Check immediately before deletion.
  if (await isSaved(id)) return false;
  await deleteStored([
    ...(source ? [source.recording] : []),
    transcriptFile(id),
    `transcripts/${id}/job.json`,
    ...["state.json", "draft.json", "narration.json", ...audio].map((file) => `storybooks/${id}/${file}`),
  ]);
  return true;
}
