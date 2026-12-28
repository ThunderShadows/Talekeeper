/** Splits a page into sentences, keeping every character. An old browser that can't do it gets the whole page as one. */
export function sentences(text: string, language: string): string[] {
  if (typeof Intl.Segmenter !== "function") return [text];
  return Array.from(new Intl.Segmenter(language, { granularity: "sentence" }).segment(text), ({ segment }) => segment);
}

/** Which sentence is being read when `share` (0 to 1) of the sound has played. Bulbul gives no timings, so this goes by length. */
export function sentenceAt(parts: string[], share: number): number {
  let left = share * parts.join("").length;
  const found = parts.findIndex((part) => (left -= part.length) < 0);
  return found < 0 ? parts.length - 1 : found;
}
