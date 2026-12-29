/** The app's own words in the languages that aren't written in the code. Each file in `labels/` maps the English words to that language. */
type File = Record<string, string>;

const FILES: Record<string, () => Promise<{ default: File }>> = {
  "as-IN": () => import("../labels/as-IN.json"),
  "bn-IN": () => import("../labels/bn-IN.json"),
  "gu-IN": () => import("../labels/gu-IN.json"),
  "ml-IN": () => import("../labels/ml-IN.json"),
  "mr-IN": () => import("../labels/mr-IN.json"),
  "ne-IN": () => import("../labels/ne-IN.json"),
  "od-IN": () => import("../labels/od-IN.json"),
  "pa-IN": () => import("../labels/pa-IN.json"),
  "ta-IN": () => import("../labels/ta-IN.json"),
  "te-IN": () => import("../labels/te-IN.json"),
  "ur-IN": () => import("../labels/ur-IN.json"),
};

/** The languages Mayura doesn't know. Sarvam 105B wrote these words, and nobody who reads the languages has checked them yet. */
const NEWER: typeof FILES = {
  "brx-IN": () => import("../labels/brx-IN.json"),
  "doi-IN": () => import("../labels/doi-IN.json"),
  "kok-IN": () => import("../labels/kok-IN.json"),
  "ks-IN": () => import("../labels/ks-IN.json"),
  "mai-IN": () => import("../labels/mai-IN.json"),
  "mni-IN": () => import("../labels/mni-IN.json"),
  "sa-IN": () => import("../labels/sa-IN.json"),
  "sat-IN": () => import("../labels/sat-IN.json"),
  "sd-IN": () => import("../labels/sd-IN.json"),
};
Object.assign(FILES, NEWER);

/** Languages the app's buttons and messages can be shown in. Books can be read in more. */
export const LABELLED = ["en-IN", "hi-IN", "kn-IN", ...Object.keys(FILES)];

const loaded: Record<string, File> = {};
export const hasLabels = (language: string) => language in loaded;

/** Fetches a language's words once. Until then, and for anything missing, the English words show. */
export async function loadLabels(language: string) {
  if (!Object.hasOwn(FILES, language) || hasLabels(language)) return false;
  loaded[language] = (await FILES[language]()).default;
  return true;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** One label. A label with a number or a name in it is kept as "Page {0} of {1}". */
export function label(words: File | undefined, english: string): string {
  if (!words) return english;
  if (Object.hasOwn(words, english)) return words[english];
  if (english.includes(" · ")) return english.split(" · ").map((part) => label(words, part)).join(" · ");
  for (const [key, value] of Object.entries(words)) {
    if (!key.includes("{0}")) continue;
    const found = english.match(new RegExp(`^${key.split(/\{\d\}/).map(escape).join("(.+)")}$`));
    if (found) return value.replace(/\{(\d)\}/g, (_, n) => { const inside = found[Number(n) + 1]; return Object.hasOwn(words, inside) ? words[inside] : inside; });
  }
  return english;
}
export const inLanguage = (language: string, english: string) => label(loaded[language], english);
