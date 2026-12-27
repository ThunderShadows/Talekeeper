"use client";

import { useSyncExternalStore } from "react";
import { type SetupLanguage, type Words, firstLanguage, loadSetup, parseSetup, saveSetup } from "@/lib/setup";

/** Used when the browser won't save the choice, so the button still works until the page closes. */
let unsaved: SetupLanguage | undefined;
export const currentLanguage = (): SetupLanguage => unsaved ?? parseSetup(loadSetup()).language ?? firstLanguage(navigator.languages);

/** Changes the language of every screen. Setup keeps it, with the parent's other choices. */
export function setLanguage(language: SetupLanguage) {
  saveSetup({ ...parseSetup(loadSetup()), language });
  unsaved = parseSetup(loadSetup()).language === language ? undefined : language;
  window.dispatchEvent(new Event("shelf-change")); // A change in this tab doesn't send a storage event.
}

function subscribe(update: () => void) {
  addEventListener("storage", update);
  addEventListener("shelf-change", update);
  return () => {
    removeEventListener("storage", update);
    removeEventListener("shelf-change", update);
  };
}

/** The three menu languages. Give `t` either an entry from the word list, or the words in English, Hindi and Kannada. */
export type Translate = { (words: Words): string; (en: string, hi: string, kn: string): string };

/** The language chosen for the app. The server can't know it, so pages start in English and change as they load. */
export function useLanguage() {
  const language = useSyncExternalStore(subscribe, currentLanguage, () => "en-IN" as const);
  const t: Translate = (words: Words | string, hi?: string, kn?: string) =>
    typeof words === "string" ? { "en-IN": words, "hi-IN": hi!, "kn-IN": kn! }[language] : words[language];
  return { language, t };
}
