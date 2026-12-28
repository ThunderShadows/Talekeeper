"use client";

import { useState } from "react";
import { PROBLEMS, R } from "@/lib/record-words";
import { TELLERS } from "@/lib/words";
import type { Words } from "@/lib/setup";
import { W, pageOf } from "@/lib/words";
import { useLanguage } from "../use-language";
import { addToShelf } from "@/lib/shelf";
import type { Story, StoryPage } from "@/lib/story";

export type Book = { id: string; title: string; language: string; pages: StoryPage[]; made?: Words | null };

/** The teller checks the finished book, says who told it, then saves or discards it. */
export function Review({ book, onSaved, onDiscarded }: { book: Book; onSaved: (teller: string) => void; onDiscarded: () => void }) {
  const { t } = useLanguage();
  const [who, setWho] = useState<(typeof TELLERS)[number] | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<"expired" | "failed" | null>(null);
  const [confirming, setConfirming] = useState(false);
  const teller = name.trim() || (who && t(who.name));

  async function send(url: string, init: RequestInit, then: (reply: Response) => void | Promise<void>) {
    setBusy(true);
    setFailed(null);
    try {
      const response = await fetch(url, init);
      if (response.status === 410) {
        setFailed("expired");
        return setBusy(false);
      }
      if (!response.ok) throw new Error(`${url} returned ${response.status}`);
      await then(response);
    } catch (error) {
      console.error(error);
      setFailed("failed");
      setBusy(false);
    }
  }

  const save = () => send("/api/stories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: book.id, teller: { name: teller, relation: who?.relation } }),
  }, async (reply) => {
    // Uses the name that was really saved, because that is what anyone with the link will see.
    const { teller: saved } = (await reply.json()) as Pick<Story, "teller">;
    addToShelf({ id: book.id, title: book.title, language: book.language, teller: saved, sample: false });
    onSaved(saved.name);
  });

  return (
    <>
      <p className="done" role="status">{t(R.bookReady)}</p>
      {book.made && <p className="hint">{t(W.madeFor)}{t(book.made)}</p>}
      <section className="book">
        <h2 lang={book.language} dir="auto">{book.title}</h2>
        <ol lang={book.language}>
          {book.pages.map((page, i) => <li key={i} dir="auto">{page.text}{page.audio && <audio controls preload="none" src={page.audio} aria-label={t(pageOf(i + 1, book.pages.length))} />}</li>)}
        </ol>
        {!book.pages[0].audio && <p className="hint">{t(W.listenSoon)}</p>}
      </section>

      <fieldset className="tellers">
        <legend>{t(R.whoTold)}</legend>
        {TELLERS.filter(({ name }, i) => i === TELLERS.findIndex((other) => t(other.name) === t(name))).map((choice) => (
          <label key={t(choice.name)} className="button quiet">
            <input type="radio" name="teller" checked={!!who && t(who.name) === t(choice.name)} onChange={() => setWho(choice)} />
            {t(choice.name)}
          </label>
        ))}
      </fieldset>
      <label className="name">
        {t(R.typeName)}
        <input type="text" value={name} maxLength={40} autoComplete="off" onChange={(event) => setName(event.target.value)} />
      </label>

      {failed === "expired" && <p className="problem" role="alert">{t(PROBLEMS.expired)}</p>}
      {failed === "failed" && <p className="problem" role="alert">{t(R.didntWork)}</p>}
      {!teller && <p className="hint">{t(R.needTeller)}</p>}
      <button className="button" onClick={save} disabled={busy || !teller || failed === "expired"}>{t(R.save)}</button>

      {confirming ? (
        <button className="button danger" onClick={() => send(`/api/stories/${book.id}`, { method: "DELETE" }, onDiscarded)} disabled={busy}>
          {t(R.confirmDiscard)}
        </button>
      ) : (
        <button className="button quiet" onClick={() => setConfirming(true)} disabled={busy}>{t(R.discard)}</button>
      )}
    </>
  );
}
