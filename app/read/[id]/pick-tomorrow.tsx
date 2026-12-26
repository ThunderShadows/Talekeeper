"use client";

import { useState } from "react";
import { interest } from "@/lib/genres";
import { indianDate, loadPick, loadReading, parsePick, parseReading, pickForTomorrow, savePick, tomorrowsChoices } from "@/lib/reading";
import { PICK_STARS, loadScores, parseScores, totalStars } from "@/lib/scores";
import { loadSetup, parseSetup } from "@/lib/setup";
import { loadShelf, parseShelf, type ShelfItem } from "@/lib/shelf";
import styles from "./pick-tomorrow.module.css";

/** Two books to choose from after the quiz, once a child has enough stars. Doing nothing leaves tomorrow's story to the app, as before. */
export function PickTomorrow({ id, samples }: { id: string; samples: ShelfItem[] }) {
  // This only shows after a book is finished, so the phone's own storage can be read straight away.
  const [{ choices, waiting }] = useState(() => {
    const { stories: liked } = parseSetup(loadSetup());
    const pick = parsePick(loadPick());
    const days = parseReading(loadReading());
    const others = [...parseShelf(loadShelf()), ...samples].filter((story) => story.id !== id);
    return { waiting: pickForTomorrow(pick, days, indianDate()), choices: tomorrowsChoices(others, days, indianDate(), pick, (story) => interest(story, liked, days)) };
  });
  const [stars] = useState(() => totalStars(parseScores(loadScores())));
  const [picked, setPicked] = useState(waiting);
  const [lost, setLost] = useState(false);
  if (choices.length < 2) return null;

  const count = <p><span lang="hi">आपके सितारे</span> · Your stars: {stars} ★</p>;
  if (stars < PICK_STARS) {
    return (
      <section className={styles.pick} aria-label="Your stars">
        {count}
        <progress value={stars} max={PICK_STARS} aria-hidden="true" style={{ width: "100%", accentColor: "#be7c1f" }} />
        <p><span lang="hi">{PICK_STARS} सितारे होने पर कल की कहानी आप चुनेंगे।</span><small>Picking tomorrow&apos;s story unlocks at {PICK_STARS} stars.</small></p>
      </section>
    );
  }

  return (
    <section className={styles.pick} aria-labelledby="tomorrow">
      {count}
      <h2 id="tomorrow"><span lang="hi">कल कौन-सी कहानी पढ़ेंगे?</span><small>Pick tomorrow&apos;s story</small></h2>
      <div className={styles.covers}>
        {choices.map((story) => (
          <button key={story.id} lang={story.language} aria-pressed={story.id === picked} onClick={() => { const kept = savePick(story.id); setLost(!kept); if (kept) setPicked(story.id); }}>{story.title}</button>
        ))}
      </div>
      <p role="status">{lost ? <><span lang="hi">यह फ़ोन आपकी पसंद याद नहीं रख सका।</span><small>This phone couldn&apos;t remember your pick.</small></> : choices.some((story) => story.id === picked) && <><span lang="hi">ठीक है! यह कहानी कल मिलेगी।</span><small>Great! This one will be waiting tomorrow.</small></>}</p>
    </section>
  );
}
