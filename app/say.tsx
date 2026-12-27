"use client";

import type { Words } from "@/lib/setup";
import { useLanguage } from "./use-language";

/** Words in the chosen language, for pages the server draws. */
export function Say({ words }: { words: Words }) {
  return useLanguage().t(words);
}
