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

/** Only offer verified Sarvam books from the recorder's sample link. */
export function isSarvamSample(story: Story) {
  const tools = story.source?.generatedWith ?? [];
  return story.sample && !tools.includes("OpenAI Sound") &&
    tools.some(name => name.startsWith("sarvam-")) && tools.some(name => name.startsWith("bulbul:"));
}

export function sampleCredit(story: Story) {
  if (isSarvamSample(story)) return "Sample story generated with Sarvam";
  if (story.source?.generatedWith.includes("OpenAI Sound")) return "Sample story narrated with OpenAI Sound";
  return "Sample story";
}
