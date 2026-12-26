import "server-only";
import { checkNarration } from "./narrate";
import { getSeedStories } from "./seed";
import { storageMode } from "./storage-mode";
import { deleteStored, readJson, writeJson } from "./store";
import type { Story } from "./story";
import { checkStorybook } from "./storybook";
import { transcriptFile, type Transcript } from "./transcribe";

export const isStoryId = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{32}$/.test(id);

const storyFile = (id: string) => `stories/${id}.json`;

/** A finished family story, or null if it was never saved. Makes no Sarvam calls. */
export const getSavedStory = (id: string) => readJson<Story>(storyFile(id));

/** A saved family story or a sample story. */
export async function findStory(id: string): Promise<Story | null> {
  if (isStoryId(id)) return storageMode() === "none" ? null : getSavedStory(id);
  return (await getSeedStories()).find((story) => story.id === id) ?? null;
}

/** Saves a reviewed book in the shape of docs/STORY_CONTRACT.md, then deletes the raw recording. */
export async function saveStory(id: string, teller: Story["teller"]): Promise<Story | null> {
  const earlier = await getSavedStory(id);
  if (earlier) return earlier;
  const [book, narration, source] = await Promise.all([checkStorybook(id), checkNarration(id), readJson<Transcript>(transcriptFile(id))]);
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
  if (await getSavedStory(id)) return false;
  const [source, narration] = await Promise.all([readJson<Transcript>(transcriptFile(id)), checkNarration(id)]);
  const audio = narration?.status === "done" ? narration.pages.map((page) => page.audio.split(/[/=]/).pop()!) : [];
  await deleteStored([
    ...(source ? [source.recording] : []),
    transcriptFile(id),
    `transcripts/${id}/job.json`,
    ...["state.json", "draft.json", "narration.json", ...audio].map((file) => `storybooks/${id}/${file}`),
  ]);
  return true;
}
