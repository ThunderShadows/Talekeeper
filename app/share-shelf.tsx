"use client";

import { useState } from "react";
import type { ShelfItem } from "@/lib/shelf";

/** Sends or copies the link to every story on this phone's shelf. Opening a link puts that story on a shelf again. */
export function ShareShelf({ stories }: { stories: ShelfItem[] }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<boolean | null>(null);
  if (!open) return <button className="button quiet open-share" onClick={() => setOpen(true)}><span lang="hi">मेरी कहानियाँ भेजें</span><small>Share my shelf</small></button>;

  const text = ["हमारे परिवार की कहानियाँ · Our family's stories", ...stories.map(({ id, title, teller }) => `${title} (${teller.name})\n${location.origin}/read/${id}`)].join("\n\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="share" aria-label="Share my shelf">
      <p><span lang="hi">ये लिंक संभालकर रखें। लिंक खोलने पर कहानी फिर इस सूची में आ जाती है।</span><small>Keep these links safe. Opening one puts that story back on your shelf.</small></p>
      <p><span lang="hi">जिसके पास लिंक होगा, वह कहानी खोल सकता है।</span><small>Anyone with a link can open that story.</small></p>
      <a className="button" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><span lang="hi">WhatsApp पर भेजें</span><small>Send on WhatsApp</small></a>
      <button className="button quiet" onClick={copy}><span lang="hi">लिंक कॉपी करें</span><small>Copy the links</small></button>
      {copied === true && <p className="read" role="status"><span lang="hi">लिंक कॉपी हो गए।</span><small>Links copied.</small></p>}
      {copied === false && (
        <label role="alert"><span lang="hi">कॉपी नहीं हुआ। नीचे से खुद कॉपी करें।</span><small>Copying didn&apos;t work. Please copy the links from here.</small>
          <textarea readOnly rows={6} value={text} onFocus={(event) => event.target.select()} />
        </label>
      )}
    </section>
  );
}
