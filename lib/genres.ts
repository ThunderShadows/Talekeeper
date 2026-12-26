/**
 * What kind of story each sample is, using the same names as the tiles in parent setup.
 * A translation opens at its sample's own address, so these cover all the translations too.
 * No sample is about magic yet. Choosing only that changes nothing.
 */
const GENRES: Record<string, string[]> = {
  "bandar-aur-magarmachh": ["adventure", "animals"],
  "elephants-and-mice": ["animals", "bedtime"],
  "neela-siyar": ["funny", "animals"],
  punyakoti: ["family", "animals"],
  "sher-aur-khargosh": ["adventure", "animals"],
};

/** Whether a story is one of the kinds a parent chose. A family's own story always is. */
export const suits = ({ id, sample }: { id: string; sample: boolean }, liked: string[] = []) => !sample || !!GENRES[id]?.some((genre) => liked.includes(genre));
