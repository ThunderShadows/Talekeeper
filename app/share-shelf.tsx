"use client";

import { useState } from "react";
import type { ShelfItem } from "@/lib/shelf";
import { W, tellerName } from "@/lib/words";
import { Icon } from "./ui-icon";
import { useLanguage } from "./use-language";

/** Sends or copies the link to every story on this phone's shelf. Opening a link puts that story on a shelf again. */
export function ShareShelf({ stories }: { stories: ShelfItem[] }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<boolean | null>(null);
  if (!open) return <button className="button quiet open-share" onClick={() => setOpen(true)}><Icon name="whatsapp" /> {t(W.shareShelf)}</button>;

  const text = [t(W.ourStories), ...stories.map(({ id, title, teller }) => `${title} (${t(tellerName(teller.name))})\n${location.origin}/read/${id}`)].join("\n\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="share" aria-label={t(W.shareShelf)}>
      <p>{t(W.keepLinks)}</p>
      <p>{t(W.anyoneOpens)}</p>
      <a className="button" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" /> {t(W.shareStory)}</a>
      <button className="button quiet" onClick={copy}>{t(W.copyLinks)}</button>
      {copied === true && <p className="read" role="status">{t(W.copied)}</p>}
      {copied === false && (
        <label role="alert">{t(W.copyFailed)}
          <textarea readOnly rows={6} value={text} onFocus={(event) => event.target.select()} />
        </label>
      )}
    </section>
  );
}
