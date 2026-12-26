"use client";

import { BookCover } from "./book-cover";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { interest } from "@/lib/genres";
import { type ReadingDays, indianDate, loadPick, loadReading, parsePick, parseReading, readingStreak, storiesFinished, todaysStory } from "@/lib/reading";
import { SampleLabel } from "./sample-label";
import { ShareShelf } from "./share-shelf";
import { type Scores, PICK_STARS, loadScores, parseScores, totalStars } from "@/lib/scores";
import { Icon } from "./ui-icon";
import { SETUP_LIVE, SETUP_LANGUAGES, type SetupLanguage, firstLanguage, loadSetup, parseSetup, saveSetup } from "@/lib/setup";
import { loadShelf, parseShelf, type ShelfItem } from "@/lib/shelf";

const LANGUAGES: Record<string, string> = {
  "hi-IN": "हिन्दी", "en-IN": "English", "ta-IN": "தமிழ்", "te-IN": "తెలుగు", "kn-IN": "ಕನ್ನಡ", "ml-IN": "മലയാളം",
  "mr-IN": "मराठी", "bn-IN": "বাংলা", "gu-IN": "ગુજરાતી", "pa-IN": "ਪੰਜਾਬੀ", "od-IN": "ଓଡ଼ିଆ",
};

/** Checks again when the page comes back into view, because the day may have changed. */
function subscribe(update: () => void) {
  addEventListener("storage", update);
  addEventListener("shelf-language", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    removeEventListener("storage", update);
    removeEventListener("shelf-language", update);
    document.removeEventListener("visibilitychange", update);
  };
}
const snapshot = () => JSON.stringify([indianDate(), loadReading(), loadShelf(), loadScores(), loadSetup(), loadPick()]);

type Translate = (en: string, hi: string, kn: string) => string;

function Title({ story, t }: { story: ShelfItem; t: Translate }) {
  return (
    <>
      <BookCover story={story} />
      <h3 lang={story.language}>{story.title}</h3>
      {story.sample && <SampleLabel />}
      <p className="label">{!story.sample && <><span>{t("Told by " + story.teller.name, story.teller.name + " की कहानी", story.teller.name + " ಹೇಳಿದ ಕಥೆ")}</span> · </>}<span lang={story.language}>{LANGUAGES[story.language] ?? story.language}</span></p>
    </>
  );
}

function Progress({ days, scores, t }: { days: ReadingDays; scores: Scores; t: Translate }) {
  const finished = storiesFinished(days);
  if (finished === 0) return null;
  const stars = totalStars(scores);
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

function List({ title, stories, t }: { title: string; stories: ShelfItem[]; t: Translate }) {
  if (!stories.length) return null;
  return (
    <section>
      <h2>{title}</h2>
      {stories.map((story) => (
        <article key={story.id}>
          <Title story={story} t={t} />
          <Link className="button quiet" href={`/read/${story.id}`}>
            <Icon name="book" /> {t("Read and listen", "पढ़िए और सुनिए", "ಓದಿ ಮತ್ತು ಕೇಳಿ")}
          </Link>
        </article>
      ))}
    </section>
  );
}

export function Stories({ stories }: { stories: ShelfItem[] }) {
  // The server doesn't know what this child has read, so today's story appears once the page has loaded.
  const saved = useSyncExternalStore(subscribe, snapshot, () => null);
  const [date, reading, shelf, quiz, setup, pick]: string[] = saved === null ? ["", "", "", "", "", ""] : JSON.parse(saved);
  const days = parseReading(reading);
  const family = parseShelf(shelf);
  const prefs = parseSetup(setup);
  // Unread family stories come before samples, oldest first, so a new one doesn't replace today's.
  const today = saved === null ? undefined : todaysStory([...family, ...stories], days, date, parsePick(pick), (story) => interest(story, prefs.stories, days));
  const others = (list: ShelfItem[]) => list.filter(({ id }) => id !== today?.id);
  const done = !!today && !!days[date]?.includes(today.id);

  const [temporary, setTemporary] = useState<SetupLanguage>();
  const language = temporary ?? (prefs.language && Object.hasOwn(SETUP_LANGUAGES, prefs.language) ? prefs.language
    : saved === null ? "en-IN" : firstLanguage(navigator.languages));
  const t: Translate = (en, hi, kn) => language === "hi-IN" ? hi : language === "kn-IN" ? kn : en;
  const streak = saved === null ? 0 : readingStreak(days, date);
  const more = others(stories);
  const relatives = others(family).reverse();

  return (
    <div lang={language}>
      <header className="mast">
        <h1 lang="en"><Icon name="brand" size={40} />TaleKeeper</h1>
        <label className="locale">
          <Icon name="language" /> {SETUP_LANGUAGES[language]}
          <select value={language} aria-label={t("Shelf language", "शेल्फ़ की भाषा", "ಪುಸ್ತಕದ ಕಪಾಟಿನ ಭಾಷೆ")}
            onChange={(event) => {
              const language = event.target.value as SetupLanguage;
              saveSetup({ ...parseSetup(loadSetup()), language });
              // A change in this tab does not emit a storage event. Re-read the shelf immediately.
              setTemporary(parseSetup(loadSetup()).language === language ? undefined : language);
              window.dispatchEvent(new Event("shelf-language"));
            }}>
            {Object.entries(SETUP_LANGUAGES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
          </select>
        </label>
      </header>
      <p className="intro">{t("Tell a family story. Read it as a book.", "परिवार की कहानी सुनाएँ। उसे किताब की तरह पढ़ें।", "ಕುಟುಂಬದ ಕಥೆ ಹೇಳಿ. ಅದನ್ನು ಪುಸ್ತಕವಾಗಿ ಓದಿ.")}</p>
      {stories.length > 0 && (
        <section className="today" aria-labelledby="today">
          <div className="daily">
            <h2 id="today"><Icon name="sun" /> {t("Today's story", "आज की कहानी", "ಇಂದಿನ ಕಥೆ")}</h2>
            {streak > 0 && <span><Icon name="streak" /> {streak} {t(streak === 1 ? "day" : "days", "दिन", "ದಿನ")}</span>}
          </div>
          {today && (
            <div className="feature">
              <Title story={today} t={t} />
              {done && <p className="read">✓ {t("Well done!", "शाबाश!", "ಶಭಾಷ್!")}</p>}
              <Link className="button" href={`/read/${today.id}`}>
                <Icon name={done ? "retry" : "book"} />
                {done ? t("Read again", "फिर से पढ़ें", "ಮತ್ತೆ ಓದಿ") : t("Read and listen", "पढ़िए और सुनिए", "ಓದಿ ಮತ್ತು ಕೇಳಿ")}
              </Link>
            </div>
          )}
        </section>
      )}
      <nav className="actions">
        {(relatives.length > 0 || more.length > 0) && <a href="#books"><Icon name="shelf" size={34} />{t("My shelf", "मेरी किताबें", "ನನ್ನ ಪುಸ್ತಕಗಳು")}</a>}
        <Link href="/record"><Icon name="mic" size={34} />{t("Tell a story", "कहानी सुनाइए", "ಕಥೆ ಹೇಳಿ")}</Link>
      </nav>
      {SETUP_LIVE && saved !== null && (
        <Link className="back" href="/setup"><Icon name="parent" /> {t("For parents", "माता-पिता के लिए", "ಪೋಷಕರಿಗಾಗಿ")}</Link>
      )}
      <Progress days={days} scores={parseScores(quiz)} t={t} />
      <div id="books" tabIndex={-1}>
        <List title={t("Our family's stories", "हमारे परिवार की कहानियाँ", "ನಮ್ಮ ಕುಟುಂಬದ ಕಥೆಗಳು")} stories={relatives} t={t} />
        {family.length > 0 && <div lang="en"><ShareShelf stories={family} /></div>}
        <List title={family.length ? t("More stories", "और कहानियाँ", "ಇನ್ನಷ್ಟು ಕಥೆಗಳು") : t("Sample stories", "नमूना कहानियाँ", "ಮಾದರಿ ಕಥೆಗಳು")} stories={more} t={t} />
        {!family.length && <p className="hint">{t("Your family's stories will appear here too.", "आपके परिवार की कहानियाँ भी यहीं दिखेंगी।", "ನಿಮ್ಮ ಕುಟುಂಬದ ಕಥೆಗಳೂ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.")}</p>}
      </div>
    </div>
  );
}
