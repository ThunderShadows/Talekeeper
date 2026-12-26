"use client";

import { useSyncExternalStore } from "react";
import type { ShelfItem } from "@/lib/shelf";

/** Sends one story's link on WhatsApp. Opening the link also puts a family story on that phone's shelf. */
export function ShareStory({ story: { id, title, teller, sample } }: { story: Pick<ShelfItem, "id" | "title" | "teller" | "sample"> }) {
  // The server doesn't know the site's address, so the link is filled in once the page has loaded.
  const origin = useSyncExternalStore(() => () => {}, () => location.origin, () => null);
  const text = `${sample ? title : `${title} (${teller.name})`}\n${origin ?? ""}/read/${id}`;
  return (
    <div className="share-story">
      <a className="button quiet" href={origin === null ? undefined : `https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
        <span lang="hi">WhatsApp पर भेजें</span><small>Share on WhatsApp</small>
      </a>
      {!sample && <p className="hint"><span lang="hi">जिसके पास लिंक होगा, वह कहानी खोल सकता है।</span><small>Anyone with the link can open this story.</small></p>}
    </div>
  );
}
