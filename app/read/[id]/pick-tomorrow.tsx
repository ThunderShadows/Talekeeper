"use client";

import { useState } from "react";
import { interest } from "@/lib/genres";
import { indianDate, loadPick, loadReading, parsePick, parseReading, pickForTomorrow, savePick, tomorrowsChoices } from "@/lib/reading";
import { PICK_STARS, loadScores, parseScores, totalStars } from "@/lib/scores";
import { loadSetup, parseSetup } from "@/lib/setup";
import { loadShelf, parseShelf, type ShelfItem } from "@/lib/shelf";
import { sampleTitle } from "@/lib/titles";
import { W, unlocksAt } from "@/lib/words";
import { useLanguage } from "../../use-language";
import styles from "./pick-tomorrow.module.css";

/** Two books to choose from after the quiz, once a child has enough stars. Doing nothing leaves tomorrow's story to the app, as before. */
export function PickTomorrow({ id, samples, onPick }: { id: string; samples: ShelfItem[]; onPick: () => void }) {
  // This only shows after a book is finished, so the phone's own storage can be read straight away.
  const [{ choices, waiting }] = useState(() => {
    const { stories: liked } = parseSetup(loadSetup());
    const pick = parsePick(loadPick());
    const days = parseReading(loadReading());
    const others = [...parseShelf(loadShelf()), ...samples].filter((story) => story.id !== id);
    return { waiting: pickForTomorrow(pick, days, indianDate()), choices: tomorrowsChoices(others, days, indianDate(), pick, (story) => interest(story, liked, days)) };
  });
  const { language, t } = useLanguage();
  const [stars] = useState(() => totalStars(parseScores(loadScores())));
  const [picked, setPicked] = useState(waiting);
  const [lost, setLost] = useState(false);
  if (choices.length < 2) return null;

  const count = <p>{t(W.yourStars)}: {stars} ★</p>;
  if (stars < PICK_STARS) {
    return (
      <section className={styles.pick} aria-label={t(W.yourStars)}>
        {count}
        <progress value={stars} max={PICK_STARS} aria-hidden="true" style={{ width: "100%", accentColor: "#be7c1f" }} />
        <p>{t(unlocksAt(PICK_STARS))}</p>
      </section>
    );
  }

  return (
    <section className={styles.pick} aria-labelledby="tomorrow">
      {count}
      <h2 id="tomorrow">{t(W.pickTomorrow)}</h2>
      <div className={styles.covers}>
        {choices.map((story) => {
          const title = sampleTitle(story);
          return (
            <button key={story.id} lang={title ? language : story.language} aria-pressed={story.id === picked} onClick={() => { const kept = savePick(story.id); setLost(!kept); if (kept) { setPicked(story.id); onPick(); } }}>{title ? t(title) : story.title}</button>
          );
        })}
      </div>
      <p role="status">{lost ? t(W.pickLost) : choices.some((story) => story.id === picked) && t(W.picked)}</p>
    </section>
  );
}
