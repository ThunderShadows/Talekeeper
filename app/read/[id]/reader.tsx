"use client";

import { useParams } from "next/navigation";
import { markRead } from "@/lib/reading";
import type { PagePicture } from "@/lib/seed";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { sentenceAt, sentences } from "@/lib/sentences";
import type { Story } from "@/lib/story";
import { Icon } from "../../ui-icon";
import type { ShelfItem } from "@/lib/shelf";
import { NextSteps } from "./next-steps";
import { W, pageOf } from "@/lib/words";
import { useLanguage } from "../../use-language";
import { Quiz } from "./quiz";
import styles from "./quiz.module.css";
import { useSwipe } from "./use-swipe";
import { useWordBubble } from "./word-bubble";

/** `waiting` stops anything being pressed until the right language is known. `answersFrom` is the book that spoken answers are checked against. For a translation, that isn't the book in the address. */
export function Reader({ cover, pictures, pages, language, quiz, answersFrom, samples, waiting }: Pick<Story, "pages" | "language" | "quiz"> & {
  cover: ReactNode;
  pictures?: PagePicture[];
  answersFrom: string;
  samples: ShelfItem[];
  waiting: boolean;
}) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const picture = pictures?.length === pages.length ? pictures[index] : undefined;
  const [failedImage, setFailedImage] = useState<string>();
  const [playing, setPlaying] = useState(false);
  const [problem, setProblem] = useState(false);
  /** The sound was asked for but isn't here yet. `slow` follows a moment later, so quick loads don't flicker. */
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  /** How much of the page has been read aloud, from 0 to 1, or null when it isn't being read. */
  const [heard, setHeard] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const turnedPage = useRef(false);
  /** Which way the page just turned, so it slides in from that side. */
  const [turn, setTurn] = useState("");
  const [quickQuiz, setQuickQuiz] = useState(false);
  const finished = index === pages.length || quickQuiz;
  /** Bulbul has no voice yet in some languages. Those books are for reading only. */
  const silent = !pages[0].audio;
  const quizNext = index === pages.length - 1 && quiz.length > 0;

  const bubble = useWordBubble(language);
  // The quiz only opens from its button, so a swipe on the last page can't skip there by mistake.
  const { swiped, handlers } = useSwipe(text, index, (step) => index + step >= 0 && index + step < pages.length, (step) => goTo(index + step, true));

  async function play() {
    setProblem(false);
    try {
      // After a failed download, playing alone never asks for the sound again.
      if (audio.current?.error) audio.current.load();
      await audio.current?.play();
    } catch (error) {
      // Turning the page while sound is loading cancels the old page, which is not a problem.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setPlaying(false);
      // Some phones require a tap in the reader before starting narration.
      setProblem(!(error instanceof DOMException && error.name === "NotAllowedError"));
    }
  }

  function goTo(next: number, swiped = false) {
    bubble.hide();
    setQuickQuiz(false);
    turnedPage.current = true;
    const keepPlaying = !silent && !finished && (playing || (audio.current?.ended ?? false));
    setProblem(false);
    setHeard(null);
    setTurn(swiped ? "" : next < index ? " turn turn-back" : " turn"); // A swiped page is already moving.
    setIndex(next);
    const player = audio.current;
    if (!player) return;
    player.pause();
    // Changing the sound file drops the browser's own "paused" event, so the button must be reset here.
    setPlaying(false);
    setLoading(false);
    if (next >= pages.length) return;
    if (!silent) player.src = pages[next].audio;
    // Once a child has started listening, the next page reads itself.
    if (keepPlaying) void play();
  }

  useEffect(() => {
    if (turnedPage.current) text.current?.focus();
  }, [index]);

  const { id } = useParams<{ id: string }>();
  useEffect(() => {
    if (finished && !quickQuiz) markRead(id);
  }, [finished, quickQuiz, id]);

  // Home can open a book straight to listening or the quiz, once the right language is in.
  useEffect(() => {
    if (waiting) return;
    const action = location.hash;
    if (action !== "#listen" && action !== "#quiz") return;
    // Switching language must not repeat the shortcut.
    history.replaceState(history.state, "", location.pathname + location.search);
    if (action === "#listen" && !silent) void play();
    if (action === "#quiz" && quiz.length) setQuickQuiz(true);
  }, [waiting, quiz.length, silent]);

  useEffect(() => {
    if (!loading) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 350);
    return () => clearTimeout(timer);
  }, [loading]);

  // While a page is being read, the next page's sound is fetched, so a slow connection doesn't leave a silence between them.
  const nextSound = playing && !loading ? pages[index + 1]?.audio : undefined;
  const ahead = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (!nextSound || ahead.current?.src === nextSound) return;
    ahead.current = new Audio();
    ahead.current.preload = "auto";
    ahead.current.src = nextSound;
  }, [nextSound]);

  const parts = heard === null ? null : sentences(pages[index]?.text ?? "", language);
  const now = parts && sentenceAt(parts, heard!);
  const readAgain = <button className="button quiet" onClick={() => goTo(0)}>{t(W.readAgain)}</button>;
  return (
    <div className="reader" inert={waiting}>
      <audio ref={audio} src={pages[0].audio || undefined} preload="auto" onPlay={({ currentTarget }) => { setPlaying(true); setLoading(currentTarget.readyState < 3); }} onWaiting={() => setLoading(true)} onPlaying={() => setLoading(false)} onPause={() => { setPlaying(false); setLoading(false); }} onEnded={() => setHeard(null)}
        onTimeUpdate={({ currentTarget: { currentTime, duration, ended } }) => { if (currentTime > 0 && duration > 0 && !ended) setHeard(currentTime / duration); }} onError={() => { setProblem(true); setLoading(false); }} />

      {finished ? (
        quiz.length > 0 ? <Quiz questions={quiz} language={language} answersFrom={answersFrom} samples={samples} readAgain={readAgain} /> : (
            <section className={styles.quiz}><p className="done" ref={text} tabIndex={-1}>{t(W.theEnd)}</p><NextSteps id={id} samples={samples}>{readAgain}</NextSteps></section>
        )
      ) : (
        <>
          {picture && failedImage !== picture.src ? (
            <figure>
              <img key={picture.src} className="book-cover page-art" src={picture.src} alt={picture.alt} lang="en"
                // The first image can fail before hydration attaches onError.
                ref={(image) => { if (image?.complete && !image.naturalWidth) setFailedImage(picture.src); }}
                width={1200} height={800} onError={() => setFailedImage(picture.src)} />
            </figure>
          ) : cover}
          <div className="leaf" {...handlers}>
            <div className="page-number"><progress value={index + 1} max={pages.length} aria-hidden="true" /><p className="count" aria-label={t(pageOf(index + 1, pages.length))}>{index + 1} / {pages.length}</p></div>
            <p key={index} className={`page${turn}`} lang={language} dir="auto" ref={text} tabIndex={-1} onClick={(event) => { if (!swiped.current) bubble.tap(event); }}>{parts ? parts.map((part, i) => <span key={i} className={i === now ? "now" : undefined}>{part}</span>) : pages[index].text}</p>
          </div>
          {bubble.shown}
          {problem && <p className="problem" role="alert">{t(W.noSound)}</p>}
          <div className="controls">
            {index > 0 && <button className="button quiet" onClick={() => goTo(index - 1)}><Icon name="back" />{t(W.previous)}</button>}
            {silent ? <p className="listen soon">{t(W.listenSoon)}</p> : <button className="button listen" onClick={() => (playing ? audio.current?.pause() : void play())}>
              {slow ? <span className="dots" aria-hidden="true"><i /><i /><i /></span> : <Icon key={String(playing)} name={playing ? "pause" : "speaker"} />}
              {slow ? t("One moment…", "एक पल…", "ಒಂದು ಕ್ಷಣ…") : t(playing ? W.pause : W.listen)}
            </button>}
            <button className={quizNext ? "button quiet wide" : "button quiet"} onClick={() => goTo(index + 1)}>
              <Icon name={quizNext ? "quiz" : "next"} />
              {t(quizNext ? W.startQuiz : W.next)}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
