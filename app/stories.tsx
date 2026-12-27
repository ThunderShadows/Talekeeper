"use client";

import { BookCover } from "./book-cover";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { interest } from "@/lib/genres";
import { type ReadingDays, indianDate, loadPick, loadReading, parsePick, parseReading, pickForTomorrow, readingStreak, storiesFinished, todaysStory } from "@/lib/reading";
import { SampleLabel } from "./sample-label";
import { ShareShelf } from "./share-shelf";
import { type Scores, PICK_STARS, loadScores, parseScores, totalStars } from "@/lib/scores";
import { Icon, Marigold } from "./ui-icon";
import { SETUP_LIVE, SETUP_LANGUAGES, type SetupLanguage, firstLanguage, loadSetup, parseSetup, saveSetup } from "@/lib/setup";
import { phoneChild } from "@/lib/profiles";
import { loadShelf, parseShelf, type ShelfItem } from "@/lib/shelf";

const LANGUAGES: Record<string, string> = {
  "hi-IN": "हिन्दी", "en-IN": "English", "ta-IN": "தமிழ்", "te-IN": "తెలుగు", "kn-IN": "ಕನ್ನಡ", "ml-IN": "മലയാളം",
  "mr-IN": "मराठी", "bn-IN": "বাংলা", "gu-IN": "ગુજરાતી", "pa-IN": "ਪੰਜਾਬੀ", "od-IN": "ଓଡ଼ିଆ",
};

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
  setup: loadSetup(), pick: loadPick(), hash: location.hash, marked: bookmarks(), child: !!phoneChild(),
});

type ShelfState = ReturnType<typeof shelfState>;
const snapshot = () => JSON.stringify(shelfState());

type Translate = (en: string, hi: string, kn: string) => string;

type Book = ShelfItem & { pageCount?: number };
const SAVED = "talekeeper-bookmarks";
function bookmarks(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(SAVED) ?? "[]");
    return Array.isArray(ids) ? ids.filter(id => typeof id === "string") : [];
  } catch { return []; }
}

const titles = new Map([
  ["bandar-aur-magarmachh", ["The Jamun Tree", "जामुन का पेड़", "ಜಾಮೂನು ಮರ"]],
  ["sher-aur-khargosh", ["The Lion and the Rabbit", "प्यारा खरगोश और दयालु शेर", "ಮುದ್ದಾದ ಚಿಕ್ಕ ಮೊಲ ಮತ್ತು ದಯಾಳು ಸಿಂಹ"]],
  ["neela-siyar", ["The Blue Jackal", "नीला सियार", "ನೀಲಿ ನರಿ"]],
  ["elephants-and-mice", ["The Kind Elephants and the Little Mice", "दयालु हाथी और छोटे चूहे", "ದಯೆಯ ಆನೆಗಳು ಮತ್ತು ಚಿಕ್ಕ ಇಲಿಗಳು"]],
  ["punyakoti", ["Punyakoti the Cow", "पुण्यकोटी गाय की सच्चाई", "ಪುಣ್ಯಕೋಟಿ ಹಸುವಿನ ಸತ್ಯ"]],
]);

function Title({ story, t }: { story: Book; t: Translate }) {
  const names = story.sample && titles.get(story.id);
  const language = t("en-IN", "hi-IN", "kn-IN");
  const original = <span lang={story.language}>{story.title}</span>;
  const primary = names && language !== story.language && t(names[0], names[1], names[2]);
  return (
    <>
      <h3>{primary ? <>{primary}<small>{original}</small></> : <>{original}{names && language !== "en-IN" && <small lang="en">{names[0]}</small>}</>}</h3>
      <p className="details">
        {!story.sample && <span>{t("Told by " + story.teller.name, story.teller.name + " की कहानी", story.teller.name + " ಹೇಳಿದ ಕಥೆ")}</span>}
        <span lang={story.language}>{LANGUAGES[story.language] ?? story.language}</span>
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
  const { date, reading, shelf, quiz, setup, pick, hash, marked, child }: ShelfState = saved === null
    ? { date: "", reading: "", shelf: "", quiz: "", setup: "", pick: "", hash: "", marked: [], child: false }
    : JSON.parse(saved);
  const days = parseReading(reading);
  const family = parseShelf(shelf);
  const prefs = parseSetup(setup);
  // Unread family stories come before samples, oldest first, so a new one doesn't replace today's.
  const today = saved === null ? undefined : todaysStory([...family, ...stories], days, date, parsePick(pick), (story) => interest(story, prefs.stories, days));
  // After today's story, the way forward is one they haven't read today. A book they chose for tomorrow waits, unless it's the only one left.
  const later = saved === null ? null : pickForTomorrow(parsePick(pick), days, date);
  const unread = [...family, ...stories].filter(({ id }) => !days[date]?.includes(id));
  const others = unread.filter(({ id }) => id !== later);
  const next = saved === null || !days[date]?.length ? undefined
    : todaysStory(others.length ? others : unread, days, date, null, (story) => interest(story, prefs.stories, days));
  const done = !!today && !!days[date]?.includes(today.id);

  const [temporary, setTemporary] = useState<SetupLanguage>();
  const language = temporary ?? (prefs.language && Object.hasOwn(SETUP_LANGUAGES, prefs.language) ? prefs.language
    : saved === null ? "en-IN" : firstLanguage(navigator.languages));
  const t: Translate = (en, hi, kn) => language === "hi-IN" ? hi : language === "kn-IN" ? kn : en;
  const streak = saved === null ? 0 : readingStreak(days, date);
  const section = hash === "#books" ? "books" : hash === "#progress" ? "progress" : "home";
  const [filter, setFilter] = useState("all");
  const [storageError, setStorageError] = useState(false);
  const all = [...family.slice().reverse(), ...stories];
  const books = section === "home" ? all.filter(book => book.id !== today?.id).slice(0, 3)
    : all.filter(book => filter === "saved" ? marked.includes(book.id) : filter === "family" ? !book.sample : true);
  const nav = [
    ["home", "home", t("Home", "होम", "ಮುಖಪುಟ")],
    ["books", "shelf", t("My library", "मेरी किताबें", "ನನ್ನ ಪುಸ್ತಕಗಳು")],
    ["progress", "trophy", t("Progress", "मेरी प्रगति", "ಪ್ರಗತಿ")],
  ] as const;
  function toggle(id: string) {
    try {
      const ids = bookmarks();
      localStorage.setItem(SAVED, JSON.stringify(ids.includes(id) ? ids.filter(key => key !== id) : [...ids, id]));
      setStorageError(false);
      window.dispatchEvent(new Event("shelf-change"));
    } catch { setStorageError(true); }
  }

  return (
    <div lang={language} className="storybook">
      <header className="mast">
        <h1 lang="en"><a href="#home"><Icon name="brand" size={50} />TaleKeeper</a></h1>
        <nav aria-label={t("Reading", "पढ़ना", "ಓದು")}>
          {nav.map(([key, icon, label]) => (
            <a key={key} href={"#" + key} aria-current={section === key ? "page" : undefined}
              onClick={() => { setFilter("all"); window.scrollTo(0, 0); }}>
              <Icon name={icon} size={21} /> {label}
            </a>
          ))}
        </nav>
        <label className="locale">
          <Icon name="language" /> {SETUP_LANGUAGES[language]}
          <select value={language} aria-label={t("Shelf language", "शेल्फ़ की भाषा", "ಪುಸ್ತಕದ ಕಪಾಟಿನ ಭಾಷೆ")}
            onChange={(event) => {
              const language = event.target.value as SetupLanguage;
              saveSetup({ ...parseSetup(loadSetup()), language });
              // A change in this tab does not emit a storage event. Re-read the shelf immediately.
              setTemporary(parseSetup(loadSetup()).language === language ? undefined : language);
              window.dispatchEvent(new Event("shelf-change"));
            }}>
            {Object.entries(SETUP_LANGUAGES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
          </select>
        </label>
        <Link className="pill tell" href="/record"><Icon name="mic" size={26} />{t("Tell a story", "कहानी सुनाएँ", "ಕಥೆ ಹೇಳಿ")}</Link>
      </header>
      {section === "home" && today && (
        <section className="feature today" aria-labelledby="today">
          <Marigold />
          <div className="scene"><BookCover story={today} /></div>
          <div className="feature-copy">
            <div className="daily">
              <h2 id="today" className={done ? "read" : undefined}><Icon name="sun" />{done ? t("Story finished", "कहानी पूरी हुई", "ಕಥೆ ಮುಗಿಯಿತು") : t("Today's story", "आज की कहानी", "ಇಂದಿನ ಕಥೆ")}</h2>
              {streak > 0 && <span><Icon name="streak" size={19} /> {streak} {t(streak === 1 ? "day" : "days", "दिन", "ದಿನ")}</span>}
            </div>
            <Title story={today} t={t} />
            <div className="actions">
              <Link className="pill" href={`/read/${today.id}`}><Icon name={done ? "retry" : "book"} />{done ? t("Read again", "फिर से पढ़ें", "ಮತ್ತೆ ಓದಿ") : t("Read", "पढ़ें", "ಓದಿ")}</Link>
              <Link className="pill golden" href={`/read/${today.id}#listen`}><Icon name="listen" />{t("Listen", "सुनें", "ಕೇಳಿ")}</Link>
            </div>
            <Link className="quick" href={`/read/${today.id}#quiz`}><b aria-hidden="true">★</b>{t("Quick quiz", "कहानी का खेल", "ಪ್ರಶ್ನೆ ಆಟ")}<Icon name="next" size={18} /></Link>
          </div>
        </section>
      )}
      {section === "progress" && <h2>{t("My progress", "मेरी प्रगति", "ನನ್ನ ಪ್ರಗತಿ")}</h2>}
      {section !== "books" && <Progress days={days} scores={parseScores(quiz)} t={t} />}
      {section === "progress" ? (
        <div className="milestone">
          <ReadingWeek days={days} date={date} language={language} t={t} />
          <h3>{streak} {t(streak === 1 ? "day in a row" : "days in a row", "दिन लगातार", "ದಿನಗಳು ಸತತವಾಗಿ")}</h3>
          <p>{days[date]?.length ? (next ? t("You read today! Want another?", "आज आपने पढ़ लिया! एक और पढ़ेंगे?", "ಇಂದು ಓದಿದ್ದೀರಿ! ಇನ್ನೊಂದು ಓದುವಿರಾ?") : t("You read today! Come back tomorrow.", "शाबाश! कल फिर पढ़ना।", "ಇಂದು ಓದಿದ್ದೀರಿ! ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ.")) : t("Finish a book to grow your streak.", "एक कहानी पूरी करें।", "ಒಂದು ಕಥೆ ಓದಿ ಮುಗಿಸಿ.")}</p>
          {next ? <Link className="pill" href={`/read/${next.id}`}>{t("Read the next story", "अगली कहानी पढ़ें", "ಮುಂದಿನ ಕಥೆ ಓದಿ")} <Icon name="next" /></Link>
            : <a className="pill" href="#home">{t("Today's story", "आज की कहानी", "ಇಂದಿನ ಕಥೆ")} <Icon name="next" /></a>}
          {child && <p><Link href="/parents">{t("For parents: what your child remembers", "माता-पिता के लिए: बच्चे को क्या याद रहा", "ಪೋಷಕರಿಗಾಗಿ: ಮಗುವಿಗೆ ಏನು ನೆನಪಿದೆ")} <Icon name="next" size={18} /></Link></p>}
        </div>
      ) : (
        <section>
          <div className="section-title">
            <h2>{section === "home" ? t("More stories", "और कहानियाँ", "ಇನ್ನಷ್ಟು ಕಥೆಗಳು") : nav[1][2]}</h2>
            {section === "home" && <a href="#books" onClick={() => { setFilter("all"); window.scrollTo(0, 0); }}>{t("View library", "सभी देखें", "ಎಲ್ಲಾ ನೋಡಿ")} <Icon name="next" size={18} /></a>}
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
          {!books.length && <p>{filter === "saved" ? t("Bookmark a story to keep it here.", "कहानी पर बुकमार्क दबाएँ।", "ಇಲ್ಲಿ ಉಳಿಸಲು ಕಥೆಗೆ ಗುರುತು ಹಾಕಿ.") : t("Tell a story to start your family shelf.", "अपनी कहानी सुनाएँ।", "ನಿಮ್ಮ ಕಥೆಯನ್ನು ಹೇಳಿ.")}</p>}
          {section === "books" && filter === "family" && !!family.length && <div lang="en"><ShareShelf stories={family} /></div>}
        </section>
      )}
      {SETUP_LIVE && saved !== null && <Link className="back" href="/setup"><Icon name="parent" /> {t("For parents", "माता-पिता के लिए", "ಪೋಷಕರಿಗಾಗಿ")}</Link>}
    </div>
  );
}
