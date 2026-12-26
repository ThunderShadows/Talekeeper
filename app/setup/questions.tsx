"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { type Answers, MOST_STORIES, PRIVACY, QUESTIONS, SETUP_LANGUAGES, type Setup, type SetupLanguage, type Words, answered, chosen, firstLanguage, loadSetup, parseSetup, saveSetup } from "@/lib/setup";
import styles from "./setup.module.css";
import { type Trouble, useListen } from "./use-listen";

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
  done: say("Go to today's story", "आज की कहानी पर जाएँ", "ಇಂದಿನ ಕಥೆಗೆ ಹೋಗಿ"),
};
const TROUBLE: Record<Trouble, Words> = {
  blocked: say("The microphone is off. Please tap a picture.", "माइक बंद है। कृपया चित्र दबाइए।", "ಮೈಕ್ ಆಫ್ ಆಗಿದೆ. ದಯವಿಟ್ಟು ಚಿತ್ರವನ್ನು ಒತ್ತಿ."),
  unclear: say("I didn't catch that. Say it again, or tap a picture.", "ठीक से समझ नहीं आया। फिर से बोलिए या चित्र दबाइए।", "ಸರಿಯಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳಿ, ಅಥವಾ ಚಿತ್ರವನ್ನು ಒತ್ತಿ."),
  failed: say("I can't listen right now. Please tap a picture.", "अभी सुन नहीं पा रहे। कृपया चित्र दबाइए।", "ಈಗ ಕೇಳಲು ಆಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಚಿತ್ರವನ್ನು ಒತ್ತಿ."),
  over: say("Spoken answers are finished for today. Please tap a picture.", "आज बोलकर जवाब देना पूरा हो गया। कृपया चित्र दबाइए।", "ಇಂದಿನ ಮಾತಿನ ಉತ್ತರಗಳು ಮುಗಿದಿವೆ. ದಯವಿಟ್ಟು ಚಿತ್ರವನ್ನು ಒತ್ತಿ."),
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
  const [heard, setHeard] = useState<{ heard: string; answers: Answers } | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);
  const moved = useRef(false);
  const listen = useListen(setHeard);

  // The answers are only on this phone, so the server can't draw them.
  useEffect(() => {
    const saved = parseSetup(loadSetup());
    setSetup({ ...saved, language: saved.language ?? firstLanguage(navigator.languages) });
    // A reload while choosing two favourites comes back to that question.
    const choosing = !saved.finished && !!saved.choosingTwo;
    setAt(saved.finished ? QUESTIONS.length : choosing ? QUESTIONS.findIndex(({ id }) => id === "stories") : nextQuestion(saved));
    setTwo(choosing || (saved.stories?.length ?? 0) > 1);
  }, []);
  // Leaving by Skip or the phone's Back button must not talk over the next story.
  useEffect(() => () => audio.current?.pause(), []);
  // After each step, screen readers start from the new question.
  useEffect(() => { if (moved.current) heading.current?.focus(); }, [at]);

  if (!setup) return <p className={styles.waiting} role="status">…</p>;
  const language = setup.language ?? "en-IN";
  const t = (text: Words) => text[language];
  const question = QUESTIONS[at];

  function keep(next: Setup) {
    setSetup(next);
    saveSetup(next);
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
    router.push("/");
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
        <div className={styles.languages}>
          {(Object.keys(SETUP_LANGUAGES) as SetupLanguage[]).map((code) => (
            <button key={code} lang={code} aria-pressed={code === language} onClick={() => { audio.current?.pause(); keep({ ...setup, language: code }); }}>{SETUP_LANGUAGES[code]}</button>
          ))}
        </div>
        {!setup.finished && <button className={styles.skip} onClick={skip}>{t(TEXT.skip)}</button>}
      </div>

      {question ? (
        <>
          <p className={styles.step}>{t(TEXT.title)} · {at + 1}/{QUESTIONS.length}</p>
          <div className={styles.ask}>
            <h1 ref={heading} tabIndex={-1}>{t(question.ask)}</h1>
            <button className={styles.sound} onClick={play} aria-label={t(TEXT.listen)}><span aria-hidden="true">🔊</span></button>
          </div>
          {heard ? (
            <div className={styles.confirm} role="status">
              <p>“{heard.heard}”</p>
              <p><strong>{chosen(heard.answers, language).join(" · ")}</strong></p>
              <p>{t(TEXT.heard)}</p>
              <button className="button" onClick={() => answer(heard.answers)}>{t(TEXT.yes)}</button>
              <button className="button quiet" onClick={() => setHeard(null)}>{t(TEXT.no)}</button>
            </div>
          ) : (
            <>
              <div className={question.choices.length === 3 ? `${styles.tiles} ${styles.three}` : styles.tiles}>
                {question.choices.map(({ value, picture, label }) => (
                  <button key={value} aria-pressed={question.id === "stories" ? !!setup.stories?.includes(value) : setup[question.id] === value} onClick={() => pick(value)}>
                    <span aria-hidden="true">{picture}</span>{t(label)}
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
                  {listen.step === "ready" ? <><span aria-hidden="true">🎤 </span>{t(TEXT.speak)}</> : t(TEXT[listen.step])}
                </button>
              )}
            </>
          )}
          {at === 0 && <p className={styles.privacy}>{t(PRIVACY)}</p>}
          {(at > 0 || setup.finished) && <button className={styles.link} onClick={() => go(setup.finished ? QUESTIONS.length : at - 1)}>← {t(TEXT.back)}</button>}
        </>
      ) : (
        <>
          <h1 ref={heading} tabIndex={-1}>{t(TEXT.ready)}</h1>
          <p>{t(TEXT.change)}</p>
          <div className={styles.answers}>
            {QUESTIONS.map(({ id, ask }, i) => (
              <button key={id} onClick={() => go(i)}>{t(ask)}<strong>{chosen({ [id]: setup[id] }, language).join(" · ") || t(TEXT.none)}</strong></button>
            ))}
          </div>
          <details className={styles.nickname}>
            <summary>{t(TEXT.nickname)}</summary>
            <input aria-label={t(TEXT.nickname)} maxLength={30} autoComplete="off" value={setup.nickname ?? ""} onChange={(event) => keep({ ...setup, nickname: event.target.value })} />
            <p>{t(TEXT.nicknameNote)}</p>
          </details>
          <button className="button" onClick={() => router.push("/")}>{t(TEXT.done)}</button>
          <p className={styles.privacy}>{t(PRIVACY)}</p>
        </>
      )}
    </div>
  );
}
