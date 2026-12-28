"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { type Answers, MOST_STORIES, PRIVACY, QUESTIONS, SETUP_LANGUAGES, type Setup, type Words, answered, chosen, loadSetup, parseSetup, saveSetup } from "@/lib/setup";
import { Icon } from "../ui-icon";
import { useLanguage } from "../use-language";
import styles from "./setup.module.css";
import { type Trouble, useListen } from "./use-listen";

const spark = <path fill="#ffc84a" d="m42 3 3 8 7 3-7 2-3 8-2-8-8-2 8-3z"/>;
const bird = <><circle cx="27" cy="25" r="17" fill="#ffcb58"/><path fill="#ed8b46" d="m23 24 5-2 4 3-5 4z"/><path d="M19 20v2m16-2v2"/></>;
const mic = <><rect x="19" y="4" width="17" height="28" rx="9" fill="#f48660"/><path d="M13 23a14 14 0 0 0 29 0M28 37v8m-8 0h16M19 15h5m-5 5h5"/></>;
const hand = <><circle cx="22" cy="12" r="10" fill="#ffc655"/><path fill="#df9661" d="M19 44 8 28q1-6 10 1V13q4-8 8 0v9q5-5 8 0 5-4 7 2 6-2 5 7l-5 13z"/></>;
function books(count: number) {
  return ["#2a968a", "#e58963", "#fec64b"].slice(0, count).map((color, index) => (
    <g key={color} transform={`translate(${index % 2 * 4} ${32 - index * 13})`}>
      <rect x="5" width="41" height="13" rx="4" fill={color} />
      <path d="M13 4v5m5-5v5m21-5v5" />
    </g>
  ));
}

const pictures: Record<string, React.ReactNode> = {
  "3-5": <>{bird}<path fill="#fffdf5" d="m7 26 9 6 5-7 8 8 7-6 10 6Q25 63 7 26z"/></>,
  "6-8": <>{bird}<path fill="#eb9239" d="M13 29Q-3 17 4 33t13 2m24-6Q57 17 51 33t-13 2M20 41l-3 5m16-5 4 5M25 8l-5-6m7 6 3-6"/></>,
  "9-12": <><path fill="#bd7854" d="M10 5l10 5h16l10-5-1 24c-1 24-34 24-34 0z"/><g fill="#fff4d2"><circle cx="20" cy="21" r="9"/><circle cx="36" cy="21" r="9"/></g><path d="M20 20v3m16-3v3m-13 14 4 2 5-2"/><path fill="#ffba38" d="M24 29h8l-4 6z"/></>,
  funny: <><circle cx="27" cy="25" r="20" fill="#ffd061"/><path d="M14 21q4-8 8 0m9 0q4-8 8 0M15 27q11 4 23-1-9 24-23 1Z" fill="#fff9e8"/></>,
  adventure: <><circle cx="41" cy="12" r="8" fill="#ffbb36"/><path fill="#70b9a4" d="M4 42 23 6l11 20 6-6 13 22Z"/><path fill="#fffdf2" d="m15 21 8-15 8 15-7-4-4 6z"/></>,
  animals: <><g fill="#eca751"><circle cx="12" cy="13" r="8"/><circle cx="44" cy="13" r="8"/><circle cx="28" cy="25" r="20"/></g><path d="M17 22v2m22-2v2M23 6l2 8m7-8-2 7M9 28l7 2m31-2-7 2"/><ellipse cx="28" cy="34" rx="10" ry="7" fill="#fff0c6"/><path d="m25 29 3 3 3-3Z" fill="#653d24"/></>,
  magic: <>{spark}<path fill="#9f76bc" d="M4 40 26 16l6 5L10 45z"/><path d="M14 8v8m-4-4h8m21 20v10m-5-5h10"/></>,
  family: <><path fill="#fbd48c" d="M10 22v21h35V22z"/><path fill="#e6774f" d="M4 23 28 4l24 19z"/><path fill="#439989" d="M22 43V29h11v14"/></>,
  bedtime: <>{spark}<path fill="#f9c657" d="M29 4a21 21 0 1 0 20 28A20 20 0 0 1 29 4z"/></>,
  playful: <><path fill="#e97864" d="M26 34C-21-8 78-8 26 34Z"/><path d="m26 34-3 5h7zM26 39q9 6 0 7M17 12l-2 5"/></>,
  calm: <><path fill="#72b599" d="M10 40Q3 12 46 6 45 49 10 40z"/><path d="M5 45 36 16M22 29v-9m0 10h9"/></>,
  exciting: <><path fill="#fec44e" d="M25 4h17L28 21h13L14 46l7-18H10Z"/></>,
  slow: <><path fill="#86bb91" d="M5 33q13-40 34-7 9-15 14-3 3 11-14 10l-2 9h-6l-3-8H17l-4 8H7l3-9z"/><path d="M9 33h28m-23 0 5-14 9 1 5 13m13-9v1"/></>,
  short: books(1), medium: books(2), long: books(3),
  tap: hand, say: mic,
  both: <><g transform="translate(-3 6) scale(.69)">{hand}</g><g transform="translate(23 6) scale(.69)">{mic}</g></>,
};

const say = (en: string, hi: string, kn: string): Words => ({ "en-IN": en, "hi-IN": hi, "kn-IN": kn });
const TEXT = {
  title: say("Made for your child", "आपके बच्चे के लिए", "ನಿಮ್ಮ ಮಗುವಿಗಾಗಿ"),
  skip: say("Skip", "छोड़ें", "ಬಿಟ್ಟುಬಿಡಿ"),
  back: say("Back", "वापस", "ಹಿಂದೆ"),
  next: say("Next", "आगे", "ಮುಂದೆ"),
  listen: say("Listen to the question", "सवाल सुनिए", "ಪ್ರಶ್ನೆ ಕೇಳಿ"),
  two: say("Choose two", "दो चुनें", "ಎರಡು ಆರಿಸಿ"),
  speak: say("Or say your answer", "या बोलकर बताइए", "ಅಥವಾ ಮಾತಿನಲ್ಲಿ ಹೇಳಿ"),
  asking: say("Allow the microphone", "माइक की अनुमति दें", "ಮೈಕ್ ಅನುಮತಿಸಿ"),
  listening: say("Listening. Press when you're done", "सुन रहे हैं। बोलकर दबाइए", "ಕೇಳುತ್ತಿದ್ದೇವೆ. ಮುಗಿದಾಗ ಒತ್ತಿ"),
  checking: say("Checking…", "समझ रहे हैं…", "ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತಿದ್ದೇವೆ…"),
  heard: say("Is this right?", "क्या यह सही है?", "ಇದು ಸರಿಯೇ?"),
  yes: say("Yes", "हाँ", "ಹೌದು"),
  no: say("No, tap instead", "नहीं, चित्र से चुनें", "ಇಲ್ಲ, ನಾನೇ ಆರಿಸುತ್ತೇನೆ"),
  ready: say("All set!", "सब तैयार!", "ಎಲ್ಲ ಸಿದ್ಧ!"),
  change: say("Tap an answer to change it.", "बदलने के लिए जवाब दबाइए।", "ಬದಲಿಸಲು ಉತ್ತರವನ್ನು ಒತ್ತಿ."),
  none: say("Not chosen", "नहीं चुना", "ಆರಿಸಿಲ್ಲ"),
  nickname: say("Add a nickname (optional)", "प्यार का नाम जोड़ें (ज़रूरी नहीं)", "ಅಕ್ಕರೆಯ ಹೆಸರು ಸೇರಿಸಿ (ಬೇಕಿದ್ದರೆ)"),
  nicknameNote: say("It stays on this phone.", "यह इसी फ़ोन में रहता है।", "ಇದು ಈ ಫೋನ್‌ನಲ್ಲೇ ಇರುತ್ತದೆ."),
  saved: say("Done", "हो गया", "ಮುಗಿಯಿತು"),
  parents: say("See how the reading is going", "पढ़ाई कैसी चल रही है, देखें", "ಓದು ಹೇಗೆ ಸಾಗುತ್ತಿದೆ ನೋಡಿ"),
  done: say("Go to today's story", "आज की कहानी पर जाएँ", "ಇಂದಿನ ಕಥೆಗೆ ಹೋಗಿ"),
};
const TROUBLE: Record<Trouble, Words> = {
  blocked: say("The microphone is off. Please tap a picture.", "माइक बंद है। कृपया चित्र दबाइए।", "ಮೈಕ್ ಆಫ್ ಆಗಿದೆ. ದಯವಿಟ್ಟು ಚಿತ್ರವನ್ನು ಒತ್ತಿ."),
  unclear: say("I didn't catch that. Say it again, or tap a picture.", "ठीक से समझ नहीं आया। फिर से बोलिए या चित्र दबाइए।", "ಸರಿಯಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳಿ, ಅಥವಾ ಚಿತ್ರವನ್ನು ಒತ್ತಿ."),
  failed: say("I can't listen right now. Please tap a picture.", "अभी सुन नहीं पा रहे। कृपया चित्र दबाइए।", "ಈಗ ಕೇಳಲು ಆಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಚಿತ್ರವನ್ನು ಒತ್ತಿ."),
  over: say("Spoken answers are finished for today. Come back tomorrow to speak, or tap a picture now.", "आज बोलकर जवाब देना पूरा हो गया। बोलने के लिए कल आइए, या अभी चित्र दबाइए।", "ಇಂದಿನ ಮಾತಿನ ಉತ್ತರಗಳು ಮುಗಿದಿವೆ. ಮಾತನಾಡಲು ನಾಳೆ ಬನ್ನಿ, ಅಥವಾ ಈಗ ಚಿತ್ರವನ್ನು ಒತ್ತಿ."),
};

const nextQuestion = (answers: Answers) => {
  const first = QUESTIONS.findIndex(({ id }) => !answered(answers, id));
  return first === -1 ? QUESTIONS.length : first;
};

export function SetupQuestions() {
  const router = useRouter();
  const [setup, setSetup] = useState<Setup | null>(null);
  const [at, setAt] = useState(0);
  const [two, setTwo] = useState(false);
  /** Opened from the parents page, so finishing or leaving goes back there. */
  const [fromParents, setFromParents] = useState(false);
  const leave = () => router.push(fromParents ? "/parents" : "/");
  const [heard, setHeard] = useState<{ heard: string; answers: Answers } | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);
  const moved = useRef(false);
  const listen = useListen(setHeard);
  const { language, t } = useLanguage();

  // The answers are only on this phone, so the server can't draw them.
  useEffect(() => {
    const saved = parseSetup(loadSetup());
    setSetup(saved);
    setFromParents(new URLSearchParams(location.search).get("from") === "parents");
    // A reload while choosing two favourites comes back to that question.
    const choosing = !saved.finished && !!saved.choosingTwo;
    setAt(saved.finished ? QUESTIONS.length : choosing ? QUESTIONS.findIndex(({ id }) => id === "stories") : nextQuestion(saved));
    setTwo(choosing || (saved.stories?.length ?? 0) > 1);
  }, []);
  // Leaving by Skip or the phone's Back button must not talk over the next story.
  useEffect(() => () => audio.current?.pause(), []);
  // A question left playing would be in the old language.
  useEffect(() => { audio.current?.pause(); listen.cancel(); }, [language]);
  // After each step, screen readers start from the new question.
  useEffect(() => { if (moved.current) heading.current?.focus(); }, [at]);

  if (!setup) return <p className={styles.waiting} role="status">TaleKeeper</p>;
  const question = QUESTIONS[at];

  function keep(next: Setup) {
    setSetup(next);
    saveSetup({ ...next, language });
  }
  function go(to: number) {
    audio.current?.pause();
    listen.cancel();
    setHeard(null);
    moved.current = true;
    setAt(to);
    if (to >= QUESTIONS.length && setup) keep({ ...setup, finished: true });
  }
  /** Saves answers, then opens the next question that has none. When changing one answer, returns to the list. */
  function answer(answers: Answers) {
    const next = { ...setup, ...answers, choosingTwo: undefined };
    const to = next.finished ? QUESTIONS.length : nextQuestion(next);
    go(to);
    keep({ ...next, ...(to >= QUESTIONS.length && { finished: true }) });
  }
  function pick(value: string) {
    if (question.id !== "stories") return answer({ [question.id]: value });
    if (!two) return answer({ stories: [value] });
    listen.cancel();
    const now = setup?.stories ?? [];
    keep({ ...setup, stories: now.includes(value) ? now.filter((v) => v !== value) : [...now, value].slice(-MOST_STORIES) });
  }
  function skip() {
    audio.current?.pause();
    listen.cancel();
    // Skipping leaves the app exactly as it was, so half-given answers go too.
    if (!setup?.finished) saveSetup({ language, finished: true });
    leave();
  }
  function play() {
    listen.cancel();
    audio.current?.pause();
    audio.current = new Audio(`/setup/${language}-${question.id}.mp3`);
    void audio.current.play().catch(() => {});
  }

  return (
    <div className={styles.setup} lang={language}>
      <div className={styles.top}>
        <button className={styles.sound} aria-label={t(TEXT.back)}
          onClick={() => {
            if (question && (at > 0 || setup.finished)) go(setup.finished ? QUESTIONS.length : at - 1);
            else leave();
          }}>
          <Icon name="back" />
        </button>
        <strong>{t(TEXT.title)}</strong>
      </div>

      {question ? (
        <Fragment key={at}>
          <div className={styles.progress}>
            <div className={styles.step} role="progressbar" aria-label={t(TEXT.title)} aria-valuenow={at + 1} aria-valuemin={1} aria-valuemax={QUESTIONS.length}>
              {QUESTIONS.map(({ id }, i) => <span key={id} className={i === at ? styles.current : i < at ? styles.past : undefined} />)}
            </div>
            {!setup.finished && <button className={styles.link} onClick={skip}>{t(TEXT.skip)}</button>}
          </div>
          <div className={styles.ask}>
            <h1 ref={heading} tabIndex={-1}>{t(question.ask)}</h1>
            {language in SETUP_LANGUAGES && <button className={styles.sound} onClick={play} aria-label={t(TEXT.listen)}><Icon name="speaker" /></button>}
          </div>
          {heard ? (
            <div className={styles.confirm} role="status">
              <p>“{heard.heard}”</p>
              <p><strong>{chosen(heard.answers).map((one) => t(one)).join(" · ")}</strong></p>
              <p>{t(TEXT.heard)}</p>
              <button className="button" onClick={() => answer(heard.answers)}>{t(TEXT.yes)}</button>
              <button className="button quiet" onClick={() => setHeard(null)}>{t(TEXT.no)}</button>
            </div>
          ) : (
            <>
              <div className={question.choices.length === 3 ? `${styles.tiles} ${styles.three}` : styles.tiles}>
                {question.choices.map(({ value, label }) => (
                  <button key={value} aria-pressed={question.id === "stories" ? !!setup.stories?.includes(value) : setup[question.id] === value} onClick={() => pick(value)}>
                    <svg aria-hidden="true" viewBox="0 0 56 50" stroke="#533621" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                      {pictures[value]}
                    </svg>
                    {t(label)}
                  </button>
                ))}
              </div>
              {question.id === "stories" && (two
                ? <button className="button" disabled={!setup.stories?.length} onClick={() => answer({})}>{t(TEXT.next)}</button>
                : <button className={styles.link} onClick={() => { setTwo(true); keep({ ...setup, choosingTwo: true }); }}>{t(TEXT.two)}</button>)}
              {listen.trouble && <p className={styles.trouble} role="alert">{t(TROUBLE[listen.trouble])}</p>}
              {listen.trouble !== "over" && (
                <button className={listen.step === "listening" ? "button" : "button quiet"} disabled={listen.step === "asking" || listen.step === "checking"}
                  onClick={() => { audio.current?.pause(); if (listen.step === "listening") listen.stop(); else void listen.start(); }}>
                  {listen.step === "ready" ? <><Icon name="mic" />{" "}{t(TEXT.speak)}</> : t(TEXT[listen.step])}
                </button>
              )}
            </>
          )}
          {at === 0 && <p className={styles.privacy}>{t(PRIVACY)}</p>}
        </Fragment>
      ) : (
        <>
          <h1 ref={heading} tabIndex={-1}>{t(TEXT.ready)}</h1>
          <p>{t(TEXT.change)}</p>
          <div className={styles.answers}>
            {QUESTIONS.map(({ id, ask }, i) => (
              <button key={id} onClick={() => go(i)}>{t(ask)}<strong>{chosen({ [id]: setup[id] }).map((one) => t(one)).join(" · ") || t(TEXT.none)}</strong></button>
            ))}
          </div>
          <details className={styles.nickname}>
            <summary>{t(TEXT.nickname)}</summary>
            <input aria-label={t(TEXT.nickname)} maxLength={30} autoComplete="off" value={setup.nickname ?? ""} onChange={(event) => keep({ ...setup, nickname: event.target.value })} />
            <p>{t(TEXT.nicknameNote)}</p>
          </details>
          <button className="button" onClick={leave}>{t(fromParents ? TEXT.saved : TEXT.done)}</button>
          {!fromParents && <Link className="button quiet" href="/parents">{t(TEXT.parents)}</Link>}
          <p className={styles.privacy}>{t(PRIVACY)}</p>
        </>
      )}
    </div>
  );
}
