"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { type ReadingDays, indianDate, loadReading, parseReading, readingStreak, storiesFinished, todaysStory } from "@/lib/reading";
import type { Story } from "@/lib/story";

type Item = Pick<Story, "id" | "title" | "language" | "sample">;

/** Checks again when the page comes back into view, because the day may have changed. */
function subscribe(update: () => void) {
  addEventListener("storage", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    removeEventListener("storage", update);
    document.removeEventListener("visibilitychange", update);
  };
}
const snapshot = () => `${indianDate()} ${loadReading()}`;

function Title({ story }: { story: Item }) {
  return (
    <>
      <h3 lang={story.language}>{story.title}</h3>
      {story.sample && <p className="label">Sample story generated with Sarvam</p>}
    </>
  );
}

function Progress({ days, date }: { days: ReadingDays; date: string }) {
  const finished = storiesFinished(days);
  if (finished === 0) return null;
  const streak = readingStreak(days, date);
  const readToday = !!days[date]?.length;
  return (
    <section className="progress" aria-label="Your reading">
      <p><strong>{streak}</strong><span lang="hi">{streak === 1 ? "दिन पढ़ा" : "दिन लगातार पढ़ा"}</span><small>{streak === 1 ? "day of reading" : "days in a row"}</small></p>
      <p><strong>{finished}</strong><span lang="hi">{finished === 1 ? "कहानी पूरी" : "कहानियाँ पूरी"}</span><small>{finished === 1 ? "story finished" : "stories finished"}</small></p>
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

export function Stories({ stories }: { stories: Item[] }) {
  // The server doesn't know what this child has read, so today's story appears once the page has loaded.
  const saved = useSyncExternalStore(subscribe, snapshot, () => null);
  const date = saved?.slice(0, 10) ?? "";
  const days = parseReading(saved?.slice(11) ?? "");
  const today = saved === null ? undefined : todaysStory(stories, days, date);
  const done = !!today && !!days[date]?.includes(today.id);
  const others = stories.filter((story) => story !== today);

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
      <Progress days={days} date={date} />
      <Link className="button quiet" href="/record"><span lang="hi">कहानी सुनाइए</span><small>Tell a story</small></Link>
      {others.length > 0 && (
        <section>
          <h2><span lang="hi">और कहानियाँ</span><small>More stories</small></h2>
          {others.map((story) => (
            <article key={story.id}>
              <Title story={story} />
              <Link className="button quiet" href={`/read/${story.id}`}><span lang="hi">पढ़िए और सुनिए</span><small>Read and listen</small></Link>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
