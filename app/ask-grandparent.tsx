"use client";

import { useSyncExternalStore } from "react";
import { R } from "@/lib/record-words";
import { useLanguage } from "./use-language";

/** Opens WhatsApp with an invitation. Its link leads to a simple recorder in the chosen language. Nothing is saved on the server. */
export function AskGrandparent() {
  const { language, t } = useLanguage();
  const origin = useSyncExternalStore(() => () => {}, () => location.origin, () => null);
  const text = `${t(R.invitation)}\n${origin}/record?invite=1&lang=${language}`;
  return (
    <a className="button quiet" href={origin === null ? undefined : `https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
      {t(R.ask)}
    </a>
  );
}
