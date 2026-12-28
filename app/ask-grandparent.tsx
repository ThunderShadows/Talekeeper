"use client";

import { useSyncExternalStore } from "react";
import { R } from "@/lib/record-words";
import { Icon } from "./ui-icon";
import { useLanguage } from "./use-language";

/** Opens WhatsApp with an invitation. Its link leads to a simple recorder in the chosen language. Nothing is saved on the server. */
export function useInvitation() {
  const { language, t } = useLanguage();
  const origin = useSyncExternalStore(() => () => {}, () => location.origin, () => null);
  const text = `${t(R.invitation)}\n${origin}/record?invite=1&lang=${language}`;
  return origin === null ? undefined : `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function AskGrandparent() {
  const { t } = useLanguage();
  return <a className="button quiet" href={useInvitation()} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" /> {t(R.ask)}</a>;
}
