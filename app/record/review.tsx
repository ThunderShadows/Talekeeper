"use client";

import { useState } from "react";
import type { Words } from "@/lib/setup";
import { addToShelf } from "@/lib/shelf";
import type { Story, StoryPage } from "@/lib/story";

export type Book = { id: string; title: string; language: string; pages: StoryPage[]; made?: Words | null };

const TELLERS = [
  { hi: "दादी", en: "Dadi", relation: "Grandmother" },
  { hi: "दादा", en: "Dada", relation: "Grandfather" },
  { hi: "नानी", en: "Nani", relation: "Grandmother" },
  { hi: "नाना", en: "Nana", relation: "Grandfather" },
  { hi: "माँ", en: "Mother", relation: "Mother" },
  { hi: "पापा", en: "Father", relation: "Father" },
];

/** The teller checks the finished book, says who told it, then saves or discards it. */
export function Review({ book, onSaved, onDiscarded }: { book: Book; onSaved: (teller: string) => void; onDiscarded: () => void }) {
  const [who, setWho] = useState<(typeof TELLERS)[number] | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<"expired" | "failed" | null>(null);
  const [confirming, setConfirming] = useState(false);
  const teller = name.trim() || who?.hi;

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
      <p className="done" role="status"><span lang="hi">आपकी किताब तैयार है! सुनकर देखिए।</span><small>Your book is ready! Have a listen.</small></p>
      {book.made && <p className="hint"><span lang="hi">पसंद के हिसाब से: {book.made["hi-IN"]}</span><small>Made for: {book.made["en-IN"]}</small></p>}
      <section className="book">
        <h2 lang={book.language}>{book.title}</h2>
        <ol lang={book.language}>
          {book.pages.map((page, i) => <li key={i}>{page.text}<audio controls preload="none" src={page.audio} aria-label={`Page ${i + 1}`} /></li>)}
        </ol>
      </section>

      <fieldset className="tellers">
        <legend><span lang="hi">यह कहानी किसने सुनाई?</span><small>Who told this story?</small></legend>
        {TELLERS.map((choice) => (
          <label key={choice.hi} className="button quiet">
            <input type="radio" name="teller" checked={who === choice} onChange={() => setWho(choice)} />
            <span lang="hi">{choice.hi}</span><small>{choice.en}</small>
          </label>
        ))}
      </fieldset>
      <label className="name">
        <span lang="hi">या पहला नाम लिखें</span><small>Or type a first name</small>
        <input type="text" value={name} maxLength={40} autoComplete="off" onChange={(event) => setName(event.target.value)} />
      </label>

      {failed === "expired" && <p className="problem" role="alert"><span lang="hi">यह किताब एक दिन से ज़्यादा पुरानी है, इसलिए अब सेव नहीं हो सकती। कृपया कहानी फिर से सुनाइए।</span><small>This book is more than a day old, so it can&apos;t be saved any more. Please tell the story again.</small></p>}
      {failed === "failed" && <p className="problem" role="alert"><span lang="hi">यह नहीं हो पाया। इंटरनेट देखकर दोबारा कोशिश करें।</span><small>That didn&apos;t work. Check the internet and try again.</small></p>}
      {!teller && <p className="hint"><span lang="hi">किताब सेव करने के लिए बताइए कि कहानी किसने सुनाई।</span><small>To save the book, choose who told the story.</small></p>}
      <button className="button" onClick={save} disabled={busy || !teller || failed === "expired"}><span lang="hi">किताब सेव करें</span><small>Save this book</small></button>

      {confirming ? (
        <button className="button danger" onClick={() => send(`/api/stories/${book.id}`, { method: "DELETE" }, onDiscarded)} disabled={busy}>
          <span lang="hi">हाँ, किताब और रिकॉर्डिंग हटाएँ</span><small>Yes, delete the book and recording</small>
        </button>
      ) : (
        <button className="button quiet" onClick={() => setConfirming(true)} disabled={busy}><span lang="hi">यह किताब नहीं चाहिए</span><small>Discard this book</small></button>
      )}
    </>
  );
}
