"use client";

import { useSyncExternalStore } from "react";
import { LABELLED, hasLabels, inLanguage } from "@/lib/labels";
import { type SetupLanguage, type Words, firstLanguage, loadSetup, parseSetup, saveSetup } from "@/lib/setup";

/** Used when the browser won't save the choice, so the button still works until the page closes. */
let unsaved: SetupLanguage | undefined;
export const currentLanguage = (): SetupLanguage => unsaved ?? parseSetup(loadSetup()).language ?? firstLanguage(navigator.languages);

/** Changes the language of every screen. Setup keeps it, with the parent's other choices. */
export function setLanguage(language: SetupLanguage) {
  if (!LABELLED.includes(language)) return; // A shared link can name a language only books have.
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

/** Give `t` either an entry from the word list, or the words in English, Hindi and Kannada. Other languages are looked up by the English. */
export type Translate = { (words: Words): string; (en: string, hi: string, kn: string): string };

/** The language, and whether its words have arrived, so screens draw again when they do. */
const now = () => `${currentLanguage()} ${hasLabels(currentLanguage())}`;

/** The language chosen for the app. The server can't know it, so pages start in English and change as they load. */
export function useLanguage() {
  const language = useSyncExternalStore(subscribe, now, () => "en-IN false").split(" ")[0];
  const t: Translate = (words: Words | string, hi?: string, kn?: string) => {
    const all: Words = typeof words === "string" ? { "en-IN": words, "hi-IN": hi!, "kn-IN": kn! } : words;
    return language in all ? all[language as keyof Words] : inLanguage(language, all["en-IN"]);
  };
  return { language, t };
}
