"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { type ReadingDays, indianDate, loadReading, parseReading, readingStreak, storiesFinished, todaysStory } from "@/lib/reading";
import { SampleLabel } from "./sample-label";
import { ShareShelf } from "./share-shelf";
import { type Scores, loadScores, parseScores, totalScore } from "@/lib/scores";
import { SETUP_LIVE, loadSetup, parseSetup } from "@/lib/setup";
import { loadShelf, parseShelf, type ShelfItem } from "@/lib/shelf";

const LANGUAGES: Record<string, string> = {
  "hi-IN": "हिन्दी", "en-IN": "English", "ta-IN": "தமிழ்", "te-IN": "తెలుగు", "kn-IN": "ಕನ್ನಡ", "ml-IN": "മലയാളം",
  "mr-IN": "मराठी", "bn-IN": "বাংলা", "gu-IN": "ગુજરાતી", "pa-IN": "ਪੰਜਾਬੀ", "od-IN": "ଓଡ଼ିଆ",
};

/** Checks again when the page comes back into view, because the day may have changed. */
function subscribe(update: () => void) {
  addEventListener("storage", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    removeEventListener("storage", update);
    document.removeEventListener("visibilitychange", update);
  };
}
const snapshot = () => JSON.stringify([indianDate(), loadReading(), loadShelf(), loadScores(), loadSetup()]);

function Title({ story }: { story: ShelfItem }) {
  return (
    <>
      <h3 lang={story.language}>{story.title}</h3>
      {story.sample && <SampleLabel />}
      <p className="label">{!story.sample && <><span lang="hi">{story.teller.name} की कहानी</span> · </>}<span lang={story.language}>{LANGUAGES[story.language] ?? story.language}</span></p>
    </>
  );
}

function Progress({ days, date, scores }: { days: ReadingDays; date: string; scores: Scores }) {
  const finished = storiesFinished(days);
  if (finished === 0) return null;
  const streak = readingStreak(days, date);
  const { right, questions } = totalScore(scores);
  const readToday = !!days[date]?.length;
  return (
    <section className={questions > 0 ? "progress three" : "progress"} aria-label="Your reading">
      <p><strong>{streak}</strong><span lang="hi">{streak === 1 ? "दिन पढ़ा" : "दिन लगातार पढ़ा"}</span><small>{streak === 1 ? "day of reading" : "days in a row"}</small></p>
      <p><strong>{finished}</strong><span lang="hi">{finished === 1 ? "कहानी पूरी" : "कहानियाँ पूरी"}</span><small>{finished === 1 ? "story finished" : "stories finished"}</small></p>
      {questions > 0 && <p><strong>{right}/{questions}</strong><span lang="hi">सही जवाब</span><small>{questions === 1 ? "quiz answer right" : "quiz answers right"}</small></p>}
      {!readToday && (
        <p className="nudge">
          {streak > 0
            ? <><span lang="hi">आज भी पढ़िए और सिलसिला बनाए रखिए!</span><small>Read today to keep it going!</small></>
            : <><span lang="hi">आज पढ़िए और नई शुरुआत कीजिए!</span><small>Read today to start again!</small></>}
        </p>
      )}
    </section>
  );
}

function List({ hi, en, stories }: { hi: string; en: string; stories: ShelfItem[] }) {
  if (stories.length === 0) return null;
  return (
    <section>
      <h2><span lang="hi">{hi}</span><small>{en}</small></h2>
      {stories.map((story) => (
        <article key={story.id}>
          <Title story={story} />
          <Link className="button quiet" href={`/read/${story.id}`}><span lang="hi">पढ़िए और सुनिए</span><small>Read and listen</small></Link>
        </article>
      ))}
    </section>
  );
}

export function Stories({ stories }: { stories: ShelfItem[] }) {
  // The server doesn't know what this child has read, so today's story appears once the page has loaded.
  const saved = useSyncExternalStore(subscribe, snapshot, () => null);
  const [date, reading, shelf, quiz, setup]: string[] = saved === null ? ["", "", "", "", ""] : JSON.parse(saved);
  const days = parseReading(reading);
  const family = parseShelf(shelf);
  // Unread family stories come before samples, oldest first, so a new one doesn't replace today's.
  const today = saved === null ? undefined : todaysStory([...family, ...stories], days, date);
  const others = (list: ShelfItem[]) => list.filter(({ id }) => id !== today?.id);
  const done = !!today && !!days[date]?.includes(today.id);

  return (
    <>
      {stories.length > 0 && (
        <section className="today" aria-labelledby="today">
          <h2 id="today"><span lang="hi">आज की कहानी</span><small>Today's story</small></h2>
          {today && (
            <>
              <Title story={today} />
              {done && <p className="read"><span aria-hidden="true">✓ </span><span lang="hi">आज की कहानी पूरी हुई। शाबाश!</span><small>You finished today's story. Well done!</small></p>}
              <Link className={done ? "button quiet" : "button"} href={`/read/${today.id}`}>
                {done ? <><span lang="hi">फिर से पढ़ें</span><small>Read again</small></> : <><span lang="hi">पढ़िए और सुनिए</span><small>Read and listen</small></>}
              </Link>
            </>
          )}
        </section>
      )}
      {SETUP_LIVE && saved !== null && !parseSetup(setup).finished && (
        <Link className="button quiet for-parents" href="/setup"><span lang="hi">माता-पिता के लिए: बच्चे की पसंद बताइए</span><small>For parents: tell us what stories your child likes</small></Link>
      )}
      <Progress days={days} date={date} scores={parseScores(quiz)} />
      <Link className="button quiet" href="/record"><span lang="hi">कहानी सुनाइए</span><small>Tell a story</small></Link>
      {family.length > 0 ? (
        <>
          <List hi="हमारे परिवार की कहानियाँ" en="Our family's stories" stories={others(family).reverse()} />
          <ShareShelf stories={family} />
          <List hi="और कहानियाँ" en="More stories" stories={others(stories)} />
        </>
      ) : (
        <>
          <List hi="नमूना कहानियाँ" en="Sample stories" stories={others(stories)} />
          <p className="hint"><span lang="hi">आपके परिवार की कहानियाँ भी यहीं दिखेंगी।</span><small>Your family&apos;s stories will appear here too.</small></p>
        </>
      )}
      {SETUP_LIVE && saved !== null && parseSetup(setup).finished && (
        <Link className="back" href="/setup"><span lang="hi">माता-पिता के लिए</span> · For parents</Link>
      )}
    </>
  );
}
