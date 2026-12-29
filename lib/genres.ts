import type { ReadingDays } from "./reading";

/**
 * What kind of story each sample is, using the same names as the tiles in parent setup.
 * A translation opens at its sample's own address, so these cover all the translations too.
 * No sample is about magic yet. Choosing only that changes nothing.
 */
const GENRES: Record<string, string[]> = {
  "ajjiya-bus": ["family", "funny"],
  "bandar-aur-magarmachh": ["adventure", "animals"],
  "elephants-and-mice": ["animals", "bedtime"],
  "laal-chhatri": ["family"],
  "mithu-ki-rangoli": ["family", "animals"],
  "neela-siyar": ["funny", "animals"],
  "paani-ki-baari": ["adventure", "family"],
  punyakoti: ["family", "animals"],
  "sher-aur-khargosh": ["adventure", "animals"],
  "chal-re-bhoplya": ["funny", "adventure"],
  "matladu-tabelu": ["funny", "animals"],
  "paatti-vadai-kaagam": ["animals", "funny"],
  "tuntuni-aar-raja": ["animals", "funny"],
  "the-tailors-thread": ["animals"],
  "the-travelling-moustache": ["funny", "family"],
};

/** Whether a story is one of the kinds a parent chose. A family's own story always is. */
export const suits = ({ id, sample }: { id: string; sample: boolean }, liked: string[] = []) => !sample || !!GENRES[id]?.some((genre) => liked.includes(genre));

/**
 * How far up a story goes among those read equally long ago: a family's own, then the kinds a parent chose,
 * then the kinds this child has finished most.
 */
export function interest(story: { id: string; sample: boolean }, liked: string[] | undefined, days: ReadingDays) {
  if (!story.sample) return 1_000_000;
  const read = Object.values(days).flat().flatMap((id) => GENRES[id] ?? []);
  return (suits(story, liked) ? 1_000 : 0) + read.filter((genre) => GENRES[story.id]?.includes(genre)).length;
}

/**
 * The kind of sample a child finishes most, or undefined when no kind stands out.
 * Counts are per sample of that kind. Otherwise "animals", which every sample has, would always win.
 */
export function oftenReads(days: ReadingDays): string | undefined {
  const read = Object.values(days).flat();
  const kinds = [...new Set(Object.values(GENRES).flat())].map((genre) => {
    const ids = Object.keys(GENRES).filter((id) => GENRES[id].includes(genre));
    const times = read.filter((id) => ids.includes(id)).length;
    return { genre, times, share: times / ids.length };
  }).sort((a, b) => b.share - a.share);
  return kinds[0].times >= 2 && kinds[0].share > kinds[1].share ? kinds[0].genre : undefined;
}
