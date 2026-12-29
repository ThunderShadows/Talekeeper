"use client";

import { BackLink } from "./back-link";
import { BookCover } from "./book-cover";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { interest } from "@/lib/genres";
import { type ReadingDays, indianDate, loadPick, loadReading, parsePick, parseReading, nextStory, readingStreak, storiesFinished, todaysStory } from "@/lib/reading";
import { MusicButton, useMusic } from "./music";
import { SampleLabel } from "./sample-label";
import { AskGrandparent } from "./ask-grandparent";
import { Features } from "./features";
import { Flame } from "./flame";
import { type Mood, Pihu } from "./pihu";
import moves from "./pihu.module.css";
import { ShareShelf } from "./share-shelf";
import { type Translate, setLanguage, useLanguage } from "./use-language";
import { sampleTitle } from "@/lib/titles";
import { toldBy } from "@/lib/words";
import { type Scores, PICK_STARS, loadScores, parseScores, totalStars } from "@/lib/scores";
import { Icon, Marigold } from "./ui-icon";
import { ownName } from "@/lib/languages";
import { SETUP_LANGUAGES, SETUP_LIVE, loadSetup, parseSetup } from "@/lib/setup";
import { loadShelf, parseShelf, type ShelfItem } from "@/lib/shelf";

/** Checks again when the page comes back into view, because the day may have changed. */
function subscribe(update: () => void) {
  addEventListener("hashchange", update);
  addEventListener("storage", update);
  addEventListener("shelf-change", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    removeEventListener("hashchange", update);
    removeEventListener("storage", update);
    removeEventListener("shelf-change", update);
    document.removeEventListener("visibilitychange", update);
  };
}
const shelfState = () => ({
  date: indianDate(), reading: loadReading(), shelf: loadShelf(), quiz: loadScores(),
  setup: loadSetup(), pick: loadPick(), hash: location.hash, marked: bookmarks(), welcomed: welcomed(),
});

type ShelfState = ReturnType<typeof shelfState>;
const snapshot = () => JSON.stringify(shelfState());

type Book = ShelfItem & { pageCount?: number };
const SAVED = "talekeeper-bookmarks";
const WELCOMED = "talekeeper-welcomed";
function welcomed() {
  try { return localStorage.getItem(WELCOMED) !== null; } catch { return false; }
}
function bookmarks(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(SAVED) ?? "[]");
    return Array.isArray(ids) ? ids.filter(id => typeof id === "string") : [];
  } catch { return []; }
}

function Title({ story, t }: { story: Book; t: Translate }) {
  const names = sampleTitle(story);
  return (
    <>
      <h3>{names ? t(names) : <span lang={story.language} dir="auto">{story.title}</span>}</h3>
      <p className="details">
        {!story.sample && <span>{t(toldBy(story.teller.name))}</span>}
        <span lang={story.language}>{ownName(story.language)}</span>
        {story.pageCount && <span>{story.pageCount} {t("pages", "पन्ने", "ಪುಟಗಳು")}</span>}
      </p>
      {story.sample && <SampleLabel />}
    </>
  );
}

function Progress({ days, scores, t }: { days: ReadingDays; scores: Scores; t: Translate }) {
  const finished = storiesFinished(days);
  const stars = totalStars(scores);
  if (!finished && !stars) return null;
  return (
    <section className="progress" aria-label={t("Your reading", "आपकी पढ़ाई", "ನಿಮ್ಮ ಓದು")}>
      <p><strong>{finished}</strong>{t(finished === 1 ? "Story finished" : "Stories finished", "पूरी कहानियाँ", "ಓದಿದ ಕಥೆಗಳು")}</p>
      {stars > 0 && (
        <p>
          <strong>{stars} ★</strong>{t("Stars", "सितारे", "ನಕ್ಷತ್ರಗಳು")}
          {stars < PICK_STARS && <small>{t(`Pick tomorrow's story at ${PICK_STARS}`, `${PICK_STARS} होने पर कल की कहानी चुनें`, `${PICK_STARS} ಆದಾಗ ನಾಳೆಯ ಕಥೆ ಆರಿಸಿ`)}</small>}
        </p>
      )}
    </section>
  );
}

/** A marigold blooms for each reading day, ending on today's Indian date. */
function ReadingWeek({ days, date, language, t }: { days: ReadingDays; date: string; language: string; t: Translate }) {
  const weekday = new Intl.DateTimeFormat(language, { weekday: language === "kn-IN" ? "narrow" : "short", timeZone: "UTC" });
  const fullDate = new Intl.DateTimeFormat(language, { dateStyle: "full", timeZone: "UTC" });
  return (
    <ol className="garland" aria-label={t("Last seven days", "पिछले सात दिन", "ಕಳೆದ ಏಳು ದಿನಗಳು")}>
      {Array.from({ length: 7 }, (_, i) => {
        const day = new Date(date + "T00:00:00Z");
        day.setUTCDate(day.getUTCDate() + i - 6);
        const key = day.toISOString().slice(0, 10);
        const read = !!days[key]?.length;
        return (
          <li key={key} aria-current={date === key ? "date" : undefined}>
            <svg viewBox="0 0 40 40" role="img" aria-label={read ? t("Read", "पढ़ा", "ಓದಿದೆ") : t("No reading", "नहीं पढ़ा", "ಓದಿಲ್ಲ")}>
              {read ? <>
                {Array.from({ length: 10 }, (_, n) => <ellipse key={n} cx="20" cy="11" rx="5" ry="10" transform={`rotate(${n * 36} 20 20)`} fill={n % 2 ? "#ffbc30" : "#f08413"} />)}
                <circle cx="20" cy="20" r="10" fill="#a83d15" />
                <path d="m15 20 3 3 7-7" stroke="white" strokeWidth="2.5" fill="none" />
              </> : <circle cx="20" cy="20" r="14" stroke="#a87958" strokeDasharray="3 3" strokeWidth="2" fill="#fffaf2" />}
            </svg>
            <time dateTime={key} aria-label={fullDate.format(day)}>{weekday.format(day)}</time>
          </li>
        );
      })}
    </ol>
  );
}

export function Stories({ stories }: { stories: Book[] }) {
  // The server doesn't know what this child has read, so today's story appears once the page has loaded.
  const saved = useSyncExternalStore(subscribe, snapshot, () => null);
  const { date, reading, shelf, quiz, setup, pick, hash, marked, welcomed: seen }: ShelfState = saved === null
    ? { date: "", reading: "", shelf: "", quiz: "", setup: "", pick: "", hash: "", marked: [], welcomed: false }
    : JSON.parse(saved);
  const days = parseReading(reading);
  const family = parseShelf(shelf);
  const prefs = parseSetup(setup);
  // Unread family stories come before samples, oldest first, so a new one doesn't replace today's.
  const today = saved === null ? undefined : todaysStory([...family, ...stories], days, date, parsePick(pick), (story) => interest(story, prefs.stories, days));
  const next = days[date]?.length ? nextStory([...family, ...stories], days, date, parsePick(pick), (story) => interest(story, prefs.stories, days)) : undefined;
  const done = !!today && !!days[date]?.includes(today.id);

  useMusic();
  const { language, t } = useLanguage();
  const streak = saved === null ? 0 : readingStreak(days, date);
  // The filter is part of the address, so coming back from a book finds it again and the Shelf tab clears it.
  const filter = hash === "#family" ? "family" : hash === "#saved" ? "saved" : "all";
  const section = hash === "#books" || filter !== "all" ? "books" : hash === "#progress" ? "progress" : "home";
  function setFilter(key: string) {
    history.replaceState(history.state, "", key === "all" ? "#books" : `#${key}`);
    window.dispatchEvent(new Event("shelf-change"));
  }
  const [storageError, setStorageError] = useState(false);
  const [closed, setClosed] = useState(false);
  const [listening, setListening] = useState(false);
  const all = [...family.slice().reverse(), ...stories];
  const books = section === "home" ? all.filter(book => book.id !== today?.id).slice(0, 3)
    : all.filter(book => filter === "saved" ? marked.includes(book.id) : filter === "family" ? !book.sample : true);
  function dismiss() {
    try { localStorage.setItem(WELCOMED, "yes"); } catch { /* It shows again next time. */ }
    setClosed(true);
  }
  function toggle(id: string) {
    try {
      const ids = bookmarks();
      localStorage.setItem(SAVED, JSON.stringify(ids.includes(id) ? ids.filter(key => key !== id) : [...ids, id]));
      setStorageError(false);
      window.dispatchEvent(new Event("shelf-change"));
    } catch { setStorageError(true); }
  }

  const welcome = SETUP_LIVE && section === "home" && today && !prefs.finished && !Object.keys(days).length && !seen && !closed;
  const mood: Mood = listening ? "listening" : done ? "cheering" : "idle";
  const about = <p className="about">{t("Family stories, told by voice and read every day.", "परिवार की कहानियाँ, आवाज़ में सुनाई गईं, हर दिन पढ़ी गईं।", "ಕುಟುಂಬದ ಕಥೆಗಳು: ಬಾಯಿಂದ ಹೇಳಿ, ಪ್ರತಿದಿನ ಓದಿ.")}</p>;

  return (
    <div lang={language} className="storybook">
      {welcome && (
        <section className="welcome" aria-labelledby="welcome">
          <Pihu mood="happy" />
          <h2 id="welcome">{t("Welcome! Choose your language", "नमस्ते! अपनी भाषा चुनें", "ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಭಾಷೆ ಆರಿಸಿ")}</h2>
          {about}
          <button className="close" aria-label={t("Close", "बंद करें", "ಮುಚ್ಚಿ")} onClick={dismiss}><span aria-hidden="true">×</span></button>
          <div className="filters">
            {[...new Set([...Object.keys(SETUP_LANGUAGES), language])].map((code) =>
              <button key={code} lang={code} aria-pressed={code === language} onClick={() => setLanguage(code)}>{ownName(code)}</button>)}
            <MusicButton />
          </div>
          <div className="actions">
            <Link className="pill" href="/setup">{t("Set up for my child", "मेरे बच्चे के लिए चुनें", "ನನ್ನ ಮಗುವಿಗಾಗಿ ಹೊಂದಿಸಿ")}</Link>
            <Link className="pill golden" href={`/read/${today.id}`} onClick={dismiss}>{t("Start reading", "पढ़ना शुरू करें", "ಓದಲು ಆರಂಭಿಸಿ")}</Link>
          </div>
        </section>
      )}
      {section === "home" && !welcome && <div className="hello"><Pihu key={mood} mood={mood} />{about}<MusicButton /></div>}
      {section === "home" && today && (
        <section className="feature today" aria-labelledby="today">
          <Marigold />
          <div className={`scene ${done ? "" : moves.breathing}`}><BookCover story={today} /></div>
          <div className="feature-copy">
            <div className="daily">
              <h2 id="today" className={done ? "read" : undefined}><Icon name="sun" />{done ? t("Story finished", "कहानी पूरी हुई", "ಕಥೆ ಮುಗಿಯಿತು") : t("Today's story", "आज की कहानी", "ಇಂದಿನ ಕಥೆ")}</h2>
              {streak > 0 && <span><Flame streak={streak} /> {streak} {t(streak === 1 ? "day" : "days", "दिन", "ದಿನ")}</span>}
            </div>
            <Title story={today} t={t} />
            <div className="actions">
              <Link className="pill" href={`/read/${today.id}`}><Icon name={done ? "retry" : "book"} />{done ? t("Read again", "फिर से पढ़ें", "ಮತ್ತೆ ಓದಿ") : t("Read", "पढ़ें", "ಓದಿ")}</Link>
              <Link className="pill golden" href={`/read/${today.id}#listen`} onPointerEnter={() => setListening(true)} onPointerLeave={() => setListening(false)} onFocus={() => setListening(true)} onBlur={() => setListening(false)}><Icon name="listen" />{t("Listen", "सुनें", "ಕೇಳಿ")}</Link>
            </div>
            <Link className="quick" href={`/read/${today.id}#quiz`}><b aria-hidden="true">★</b>{t("Quick quiz", "कहानी का खेल", "ಪ್ರಶ್ನೆ ಆಟ")}<Icon name="next" size={18} /></Link>
          </div>
        </section>
      )}
      {section === "progress" && <BackLink href="/#home" />}
      {section === "progress" && <h2>{t("My progress", "मेरी प्रगति", "ನನ್ನ ಪ್ರಗತಿ")}</h2>}
      {section !== "books" && <Progress days={days} scores={parseScores(quiz)} t={t} />}
      {section === "progress" ? (
        <div className="milestone">
          <ReadingWeek days={days} date={date} language={language} t={t} />
          {streak > 0 && <p className="fire"><Flame streak={streak} scale={2} /></p>}
          <h3>{streak} {t(streak === 1 ? "day in a row" : "days in a row", "दिन लगातार", "ದಿನಗಳು ಸತತವಾಗಿ")}</h3>
          <p>{days[date]?.length ? (next ? t("You read today! Want another?", "आज आपने पढ़ लिया! एक और पढ़ेंगे?", "ಇಂದು ಓದಿದ್ದೀರಿ! ಇನ್ನೊಂದು ಓದುವಿರಾ?") : t("You read today! Come back tomorrow.", "शाबाश! कल फिर पढ़ना।", "ಇಂದು ಓದಿದ್ದೀರಿ! ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ.")) : t("Finish a book to grow your streak.", "एक कहानी पूरी करें।", "ಒಂದು ಕಥೆ ಓದಿ ಮುಗಿಸಿ.")}</p>
          {next ? <Link className="pill" href={`/read/${next.id}`}>{t("Read the next story", "अगली कहानी पढ़ें", "ಮುಂದಿನ ಕಥೆ ಓದಿ")} <Icon name="next" /></Link>
            : <a className="pill" href="#home">{t("Today's story", "आज की कहानी", "ಇಂದಿನ ಕಥೆ")} <Icon name="next" /></a>}
          {SETUP_LIVE && <p><Link href="/parents">{t("For parents: what your child remembers", "माता-पिता के लिए: बच्चे को क्या याद रहा", "ಪೋಷಕರಿಗಾಗಿ: ಮಗುವಿಗೆ ಏನು ನೆನಪಿದೆ")} <Icon name="next" size={18} /></Link></p>}
        </div>
      ) : (
        <section>
          <div className="section-title">
            <h2>{section === "home" ? t("More stories", "और कहानियाँ", "ಇನ್ನಷ್ಟು ಕಥೆಗಳು") : t("Shelf", "शेल्फ़", "ಶೆಲ್ಫ್")}</h2>
            {section === "home" && <a href="#books" onClick={() => scrollTo(0, 0)}>{t("View library", "सभी देखें", "ಎಲ್ಲಾ ನೋಡಿ")} <Icon name="next" size={18} /></a>}
          </div>
          {section === "books" && <div className="filters">
            {[["all", t("All stories", "सब कहानियाँ", "ಎಲ್ಲಾ ಕಥೆಗಳು")], ["family", t("Family", "परिवार", "ಕುಟುಂಬ")], ["saved", t("Bookmarks", "बुकमार्क", "ಗುರುತುಗಳು")]].map(([key, label]) =>
              <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
          </div>}
          {storageError && <p role="alert">{t("This phone couldn't save the bookmark.", "बुकमार्क सेव नहीं हुआ।", "ಗುರುತನ್ನು ಉಳಿಸಲಾಗಲಿಲ್ಲ.")}</p>}
          <div className="grid">
            {(saved === null ? stories : books).map(story => (
              <article key={story.id} className="cover">
                <Link href={`/read/${story.id}`}><BookCover story={story} /><Title story={story} t={t} /></Link>
                <button aria-pressed={marked.includes(story.id)} aria-label={t("Bookmark", "बुकमार्क", "ಗುರುತು") + " " + story.title} onClick={() => toggle(story.id)}><Icon name="save" size={21} /></button>
              </article>
            ))}
          </div>
          {!books.length && (filter === "saved" ? <>
            <p>{t("Bookmark a story to keep it here.", "कहानी पर बुकमार्क दबाएँ।", "ಇಲ್ಲಿ ಉಳಿಸಲು ಕಥೆಗೆ ಗುರುತು ಹಾಕಿ.")}</p>
            <button className="button" onClick={() => setFilter("all")}>{t("Browse stories", "कहानियाँ देखें", "ಕಥೆಗಳನ್ನು ನೋಡಿ")}</button>
          </> : <>
            <p>{t("Stories your family tells will be kept here.", "आपके परिवार की सुनाई कहानियाँ यहाँ रहेंगी।", "ನಿಮ್ಮ ಕುಟುಂಬ ಹೇಳಿದ ಕಥೆಗಳು ಇಲ್ಲಿ ಇರುತ್ತವೆ.")}</p>
            <Link className="button" href="/record">{t("Tell a story", "कहानी सुनाएँ", "ಕಥೆ ಹೇಳಿ")}</Link>
            <p><AskGrandparent /></p>
          </>)}
          {section === "books" && filter === "family" && !!family.length && <ShareShelf stories={family} />}
        </section>
      )}
      {section === "home" && today && <Features today={today} />}
    </div>
  );
}
