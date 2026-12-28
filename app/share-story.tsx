"use client";

import { useSyncExternalStore } from "react";
import type { ShelfItem } from "@/lib/shelf";
import { W, tellerName } from "@/lib/words";
import { Icon } from "./ui-icon";
import { useLanguage } from "./use-language";

/**
 * Sends one story's link on WhatsApp, in the language it is being read in. Opening the link also puts a family story on
 * that phone's shelf.
 */
export function useStoryLink({ id, title, language, teller, sample }: ShelfItem) {
  const { t } = useLanguage();
  // The server doesn't know the site's address, so the link is filled in once the page has loaded.
  const origin = useSyncExternalStore(() => () => {}, () => location.origin, () => null);
  const text = `${sample ? title : `${title} (${t(tellerName(teller.name))})`}\n${origin ?? ""}/read/${id}?lang=${language}`;
  return origin === null ? undefined : `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function ShareStory({ story, main }: { story: ShelfItem; main?: boolean }) {
  const { t } = useLanguage();
  return (
    <div className="share-story">
      <a className={main ? "button" : "button quiet"} href={useStoryLink(story)} target="_blank" rel="noopener noreferrer">
        <Icon name="whatsapp" /> {t(main ? W.sendToFamily : W.shareStory)}
      </a>
      {!story.sample && <p className="hint">{t(W.anyoneOpens)}</p>}
    </div>
  );
}
