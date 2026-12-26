"use client";

import { useState } from "react";
import { suits } from "@/lib/genres";
import { indianDate, loadPick, loadReading, parsePick, parseReading, savePick, tomorrowsChoices } from "@/lib/reading";
import { loadSetup, parseSetup } from "@/lib/setup";
import { loadShelf, parseShelf, type ShelfItem } from "@/lib/shelf";
import styles from "./pick-tomorrow.module.css";

/** Two books to choose from after the quiz. Doing nothing leaves tomorrow's story to the app, as before. */
export function PickTomorrow({ id, samples }: { id: string; samples: ShelfItem[] }) {
  // This only shows after a book is finished, so the phone's own storage can be read straight away.
  const [choices] = useState(() => {
    const { stories: liked } = parseSetup(loadSetup());
    return tomorrowsChoices([...parseShelf(loadShelf()), ...samples].filter((story) => story.id !== id), parseReading(loadReading()), indianDate(), (story) => suits(story, liked));
  });
  const [picked, setPicked] = useState(() => parsePick(loadPick())?.id);
  if (choices.length < 2) return null;

  return (
    <section className={styles.pick} aria-labelledby="tomorrow">
      <h2 id="tomorrow"><span lang="hi">कल कौन-सी कहानी पढ़ेंगे?</span><small>Pick tomorrow&apos;s story</small></h2>
      <div className={styles.covers}>
        {choices.map((story) => (
          <button key={story.id} lang={story.language} aria-pressed={story.id === picked} onClick={() => { savePick(story.id); setPicked(story.id); }}>{story.title}</button>
        ))}
      </div>
      <p role="status">{choices.some((story) => story.id === picked) && <><span lang="hi">ठीक है! यह कहानी कल मिलेगी।</span><small>Great! This one will be waiting tomorrow.</small></>}</p>
    </section>
  );
}
