"use client";

import { useEffect, useRef, useState } from "react";
import { interest } from "@/lib/genres";
import { indianDate, loadPick, loadReading, parsePick, parseReading, pickForTomorrow, savePick, tomorrowsChoices } from "@/lib/reading";
import { PICK_STARS, loadScores, parseScores, totalStars } from "@/lib/scores";
import { loadSetup, parseSetup } from "@/lib/setup";
import { loadShelf, parseShelf, type ShelfItem } from "@/lib/shelf";
import { sampleTitle } from "@/lib/titles";
import { W, unlocksAt } from "@/lib/words";
import { useLanguage } from "../../use-language";
import styles from "./pick-tomorrow.module.css";
import rewards from "./rewards.module.css";

/** Two books to choose from after the quiz, once a child has enough stars. Doing nothing leaves tomorrow's story to the app, as before. `opening` unwraps them the first time. */
export function PickTomorrow({ id, samples, opening, onPick }: { id: string; samples: ShelfItem[]; opening: boolean; onPick: () => void }) {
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
  const [shakes, setShakes] = useState(0);
  // On a small phone this starts below the screen, so its movement waits until a child can see it.
  const box = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!box.current) return;
    const watcher = new IntersectionObserver(([{ isIntersecting }]) => { if (isIntersecting) setSeen(true); }, { threshold: 0.6 });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);
  if (choices.length < 2) return null;

  const count = <p>{t(W.yourStars)}: {stars} ★</p>;
  if (stars < PICK_STARS) {
    return (
      <section ref={box} className={`${styles.pick} ${seen ? "" : rewards.waiting}`} aria-label={t(W.yourStars)}>
        {count}
        <progress value={stars} max={PICK_STARS} aria-hidden="true" style={{ width: "100%", accentColor: "#be7c1f" }} />
        <button type="button" className={rewards.gift} aria-disabled="true" aria-label={t(W.pickTomorrow)} aria-describedby="gift" onClick={() => setShakes(shakes + 1)}>
          <span key={shakes} className={`${rewards.ribbon} ${rewards.shake}`} aria-hidden="true"><span className={rewards.bow}>★</span></span>
        </button>
        <p id="gift">{t(unlocksAt(PICK_STARS))}</p>
      </section>
    );
  }

  return (
    <section ref={box} className={`${styles.pick} ${seen ? "" : rewards.waiting}`} aria-labelledby="tomorrow">
      {count}
      <h2 id="tomorrow">{t(W.pickTomorrow)}</h2>
      <div className={`${styles.covers} ${rewards.covers} ${opening ? rewards.opening : ""}`}>
        {choices.map((story) => {
          const title = sampleTitle(story);
          return (
            <div key={story.id} className={rewards.card}><button lang={title ? language : story.language} aria-pressed={story.id === picked} onClick={() => { const kept = savePick(story.id); setLost(!kept); if (kept) { setPicked(story.id); onPick(); } }}>{title ? t(title) : story.title}</button><span className={rewards.back} aria-hidden="true" /></div>
          );
        })}
        <span className={rewards.half} aria-hidden="true" /><span className={rewards.half} aria-hidden="true" />
      </div>
      <p role="status">{lost ? t(W.pickLost) : choices.some((story) => story.id === picked) && t(W.picked)}</p>
    </section>
  );
}
