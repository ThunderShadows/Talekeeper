import type { Words } from "./setup";

const words = (en: string, hi: string, kn: string): Words => ({ "en-IN": en, "hi-IN": hi, "kn-IN": kn });

const TODAY = words("Today", "आज", "ಇಂದು");
const ON_SHELF = words("Shelf", "शेल्फ़", "ಶೆಲ್ಫ್");

/** The screens a book can be opened from, by path and the part after #. */
const NAMES: Record<string, Words> = {
  "/": TODAY,
  "/#home": TODAY,
  "/#books": ON_SHELF,
  "/#family": ON_SHELF,
  "/#saved": ON_SHELF,
  "/#progress": words("My progress", "मेरी प्रगति", "ನನ್ನ ಪ್ರಗತಿ"),
  "/record": words("Tell a story", "कहानी सुनाएँ", "ಕಥೆ ಹೇಳಿ"),
  "/parents": words("Parents", "माता-पिता", "ಪೋಷಕರು"),
};
export const SHELF = "/#books";

/** What a page is called, or undefined for one that isn't a place to go back to, such as a page that wasn't found. */
export const nameOf = (page: string | null): Words | undefined => {
  const plain = page?.replace(/\?[^#]*/, "") ?? "";
  return Object.hasOwn(NAMES, plain) ? NAMES[plain] : undefined;
};

/** The saved page if a book can be opened from it, or the shelf. */
export const returnPage = (saved: string | null) => (saved && nameOf(saved) ? saved : SHELF);

export const backTo = (page: string): Words => {
  const name = nameOf(page) ?? NAMES[SHELF];
  return words(`Back to ${name["en-IN"]}`, `वापस: ${name["hi-IN"]}`, `ಹಿಂದೆ: ${name["kn-IN"]}`);
};
