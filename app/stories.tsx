"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { indianDate, loadReading, parseReading, readingStreak, storiesFinished, todaysStory } from "@/lib/reading";
import { loadScores, parseScores, totalScore } from "@/lib/scores";
import { loadShelf, parseShelf, type ShelfItem } from "@/lib/shelf";
import { ShareShelf } from "./share-shelf";
import { artwork, Brand, Icon, SampleLabel, Titles } from "./art";
import "./shelf.css";

type Book = ShelfItem & { credit?: string; pageCount?: number; hasQuiz?: boolean };
const languages: Record<string, string> = {
  "hi-IN": "हिन्दी", "en-IN": "English", "ta-IN": "தமிழ்", "te-IN": "తెలుగు", "kn-IN": "ಕನ್ನಡ", "ml-IN": "മലയാളം",
  "mr-IN": "मराठी", "bn-IN": "বাংলা", "gu-IN": "ગુજરાતી", "pa-IN": "ਪੰਜਾਬੀ", "od-IN": "ଓଡ଼ିଆ",
};

function subscribe(update: () => void) {
  addEventListener("storage", update);
  addEventListener("hashchange", update);
  addEventListener("preferences", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    removeEventListener("storage", update);
    removeEventListener("hashchange", update);
    removeEventListener("preferences", update);
    document.removeEventListener("visibilitychange", update);
  };
}
function preferences() {
  try { return localStorage.getItem("talekeeper-preferences"); } catch { return null; }
}
function parsePreferences(value: string | null) {
  let data;
  try { data = JSON.parse(value ?? "{}"); } catch { /* Use defaults on damaged data. */ }
  return { hindi: data?.hindi !== false, saved: (Array.isArray(data?.saved) ? data.saved : []) as string[] };
}
const snapshot = () => JSON.stringify([indianDate(), loadReading(), loadShelf(), loadScores(), location.hash, preferences()]);

function Details({ book, hindi }: { book: Book; hindi: boolean }) {
  return <div className="details">
    <span>{languages[book.language] ?? book.language}</span>
    {book.pageCount && <span>{book.pageCount} {hindi ? "पन्ने" : "pages"}</span>}
    {!book.sample && <span>{book.teller.name}</span>}
  </div>;
}

function ActionText({ hi, en, hindi }: { hi: string; en: string; hindi: boolean }) {
  return <span className="action-text">
    <span lang={hindi ? "hi" : "en"}>{hindi ? hi : en}</span>
    <small lang={hindi ? "en" : "hi"}>{hindi ? en : hi}</small>
  </span>;
}

function Featured({ book, done, hindi }: { book: Book; done: boolean; hindi: boolean }) {
  const art = artwork(book.id);
  const href = "/read/" + book.id;
  return <article className="feature today" aria-labelledby="story-title">
    <div className="scene"><img fetchPriority="high" src={`/art/${art.image}.webp`} alt={art.alt} /></div>
    <div className="feature-copy">
      <div className={done ? "eyebrow read" : "eyebrow"}><Icon name={done ? "check" : "sun"} />{done ? (hindi ? "आज की कहानी पूरी हुई" : "Today’s story finished") : (hindi ? "आज की कहानी" : "Today’s story")}</div>
      <h1 id="story-title"><Titles story={book} hindi={hindi} /></h1>
      <Details book={book} hindi={hindi} />
      {book.sample && <SampleLabel credit={book.credit} />}
      <div className="actions">
        <Link href={href} className="pill"><Icon name="book" /><ActionText hindi={hindi} hi={done ? "फिर से पढ़ें" : "पढ़ें"} en={done ? "Read again" : "Read"} /></Link>
        <Link href={href+"#listen"} className="pill golden"><Icon name="listen" /><ActionText hindi={hindi} hi="सुनें" en="Listen" /></Link>
      </div>
      {book.hasQuiz !== false && <Link href={href+"#quiz"} className="quiz-link"><Icon name="star" />{hindi ? "कहानी का खेल" : "Quick quiz"} <Icon name="arrow" /></Link>}
    </div>
  </article>;
}

export function Stories({ stories }: { stories: Book[] }) {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const [date, reading, shelf, quiz, hash, prefs] = raw ? JSON.parse(raw) : ["", "", "", "", "", ""];
  const [temporary, setTemporary] = useState<string>();
  const [filter, setFilter] = useState("all");
  const { hindi, saved } = parsePreferences(temporary ?? prefs);
  function remember(changes: { hindi?: boolean; saved?: string[] }) {
    const next = JSON.stringify({ hindi, saved, ...changes });
    try {
      localStorage.setItem("talekeeper-preferences", next);
      dispatchEvent(new Event("preferences"));
    } catch { setTemporary(next); }
  }

  const days = parseReading(reading);
  const family = parseShelf(shelf);
  const books: Book[] = [...family, ...stories];
  const today = todaysStory(books, days, date);
  const streak = date ? readingStreak(days, date) : 0;
  const finished = storiesFinished(days);
  const { right, questions } = totalScore(parseScores(quiz));
  const section = hash === "#library" ? "library" : hash === "#progress" ? "progress" : "home";
  const t = (english: string, hi: string) => hindi ? hi : english;
  const nav = [
    ["home", "home", t("Home", "होम")], ["library", "library", t("My library", "मेरी किताबें")],
    ["progress", "trophy", t("Progress", "मेरी प्रगति")],
  ] as const;
  const list: Book[] = section === "home" ? books.filter(book => book !== today).slice(0, Math.max(3, stories.length - 1))
    : filter === "family" ? family : filter === "saved" ? books.filter(book => saved.includes(book.id)) : books;

  return <div className="shelf" lang={hindi ? "hi" : "en"}>
    <header className="mast"><div className="wrap">
      <Brand />
      <nav aria-label={t("Main menu", "मेन्यू")}>
        {nav.map(([key, icon, label]) => <a key={key} href={"#"+key} aria-current={section === key ? "page" : undefined}
          onClick={() => { setFilter("all"); window.scrollTo(0, 0); }}><Icon name={icon} />{label}
          {key === "progress" && streak > 0 && <span className="streak" aria-label={streak+t(" days in a row", " दिन लगातार")}><Icon name="fire" />{streak}</span>}
        </a>)}
      </nav>
      <label className="locale">
        <Icon name="globe" /><span>{t("English", "हिन्दी")}</span><Icon name="down" />
        <select value={hindi ? "hi" : "en"} aria-label={t("Menu language", "मेन्यू की भाषा")} onChange={e => remember({ hindi: e.target.value === "hi" })}>
          <option value="en">English</option><option value="hi">हिन्दी</option>
        </select>
      </label>
      <Link href="/record" className="pill tell"><Icon name="mic" /><ActionText hindi={hindi} hi="कहानी सुनाएँ" en="Tell a story" /></Link>
    </div></header>
    <main className="wrap" aria-busy={raw === null} key={section}>
      {section === "home" && today && <Featured book={today} hindi={hindi} done={!!days[date]?.includes(today.id)} />}
      {section === "home" && finished > 0 && (
        <section className="progress" aria-label={t("Reading progress", "मेरी प्रगति")}>
          <p><Icon name="fire" /><strong>{streak}</strong>{t(streak === 1 ? "day" : "days", "दिन")}</p>
          <p><Icon name="book" /><strong>{finished}</strong>{t(finished === 1 ? "story" : "stories", "कहानियाँ")}</p>
          {questions > 0 && <p className="wide"><Icon name="star" /><strong>{right} / {questions}</strong>{t("correct", "सही")}</p>}
          {!days[date]?.length && <p className="nudge"><small>{streak ? t("Read today to keep it going!", "आज भी पढ़िए और सिलसिला बनाए रखिए!") : t("Read today to start again!", "आज पढ़िए और नई शुरुआत कीजिए!")}</small></p>}
        </section>
      )}
      {section === "progress" ? <>
        <h1>{t("My progress", "मेरी प्रगति")}</h1>
        <div className="stats">
          <p><Icon name="fire" /><strong>{streak}</strong>{t(streak === 1 ? "day of reading" : "days in a row", "दिन लगातार पढ़ा")}</p>
          <p><Icon name="book" /><strong>{finished}</strong>{t(finished === 1 ? "story finished" : "stories finished", "कहानियाँ पूरी")}</p>
          <p><Icon name="star" /><strong>{right} / {questions}</strong>{t("quiz answers right", "सवालों के सही जवाब")}</p>
        </div>
        <p>{days[date]?.length ? t("You read today! Come back tomorrow to grow your streak.", "शाबाश! कल फिर पढ़ना।") : t("Finish a story today to grow your reading streak.", "आज एक कहानी पूरी करें।")}</p>
        <a className="pill" href="#home">{t("Today’s story", "आज की कहानी")}<Icon name="arrow" /></a>
      </> : <>
        <div className="section-title">
          {section === "home" ? <>
            <h2>{t("More stories", "और कहानियाँ")}</h2>
            <a href="#library" onClick={() => { setFilter("all"); window.scrollTo(0, 0); }}>{t("View library", "सभी देखें")} <Icon name="arrow" /></a>
          </> : <h1>{t("My library", "मेरी किताबें")}</h1>}
        </div>
        {section === "library" && <div className="filters">
          {Object.entries({ all: t("All stories", "सब कहानियाँ"), family: t("Family", "परिवार"), saved: t("Bookmarks", "बुकमार्क") }).map(([key,label]) =>
            <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
        </div>}
        <div className="grid">
          {list.map(book => {
            const marked = saved.includes(book.id);
            return <article className="cover" key={book.id}>
              <Link href={"/read/"+book.id}>
                <img src={`/art/${artwork(book.id).image}.webp`} alt="" />
                <h3><Titles story={book} hindi={hindi} /></h3>
                <Details book={book} hindi={hindi} />
                {book.sample && <SampleLabel credit={book.credit} />}
              </Link>
              <button aria-pressed={marked} aria-label={t("Bookmark ", "बुकमार्क ")+book.title} onClick={() => remember({ saved: marked ? saved.filter(id => id !== book.id) : [...saved, book.id] })}>
                <Icon name="save" />
              </button>
            </article>;
          })}
        </div>
        {list.length === 0 && <p>{filter === "saved" ? t("Tap the bookmark on a book to keep it here.", "किताब पर बुकमार्क दबाएँ।") : t("Record a story to put it on your family shelf.", "अपनी कहानी रिकॉर्ड करें।")}</p>}
        {section === "library" && family.length > 0 && <ShareShelf stories={family} />}
      </>}
    </main>
  </div>;
}
