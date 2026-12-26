"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { markRead } from "@/lib/reading";
import { useEffect, useRef, useState } from "react";
import type { Story } from "@/lib/story";
import { Icon } from "../../ui-icon";
import type { ShelfItem } from "@/lib/shelf";
import { PickTomorrow } from "./pick-tomorrow";
import { Quiz } from "./quiz";

/** `answersFrom` is the book that spoken answers are checked against. For a translation, that isn't the book in the address. */
export function Reader({ pages, language, quiz, answersFrom, samples }: Pick<Story, "pages" | "language" | "quiz"> & { answersFrom: string; samples: ShelfItem[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [problem, setProblem] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const turnedPage = useRef(false);
  const [quickQuiz, setQuickQuiz] = useState(false);
  const finished = index === pages.length || quickQuiz;
  const quizNext = index === pages.length - 1 && quiz.length > 0;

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

  function goTo(next: number) {
    setQuickQuiz(false);
    turnedPage.current = true;
    const keepPlaying = !finished && (playing || (audio.current?.ended ?? false));
    setProblem(false);
    setIndex(next);
    const player = audio.current;
    if (!player) return;
    player.pause();
    // Changing the sound file drops the browser's own "paused" event, so the button must be reset here.
    setPlaying(false);
    if (next >= pages.length) return;
    player.src = pages[next].audio;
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

  // Only act on the original story. Switching translation must stop the old audio.
  useEffect(() => {
    if (answersFrom !== id) return;
    const action = location.hash;
    if (action !== "#listen" && action !== "#quiz") return;
    // Switching back to the original language must not repeat the shortcut.
    history.replaceState(history.state, "", location.pathname + location.search);
    if (action === "#listen") void play();
    if (action === "#quiz" && quiz.length) setQuickQuiz(true);
  }, [id, answersFrom, quiz.length]);

  // Shown once the story check is done. The next step is always forward.
  const pick = <>
    <PickTomorrow id={id} samples={samples} />
    <Link className="button" href="/#progress"><Icon name="next" /><span lang="hi">मेरी प्रगति देखें</span><small>See my progress</small></Link>
  </>;
  return (
    <div className="reader">
      <audio ref={audio} src={pages[0].audio} preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setProblem(true)} />

      {finished ? (
        <>
          {quiz.length > 0 ? <Quiz questions={quiz} language={language} answersFrom={answersFrom}>{pick}</Quiz> : (
            <><p className="done" ref={text} tabIndex={-1}><span lang="hi">कहानी पूरी हुई। शाबाश!</span><small>The end. Well done!</small></p>{pick}</>
          )}
          <button className="button quiet" style={{ gridColumn: "1 / -1" }} onClick={() => goTo(0)}><span lang="hi">फिर से पढ़ें</span><small>Read again</small></button>
        </>
      ) : (
        <>
          <div className="leaf">
            <div className="page-number"><progress value={index + 1} max={pages.length} aria-hidden="true" /><p className="count" aria-label={`Page ${index + 1} of ${pages.length}`}>{index + 1} / {pages.length}</p></div>
            <p className="page" lang={language} ref={text} tabIndex={-1}>{pages[index].text}</p>
          </div>
          {problem && <p className="problem" role="alert"><span lang="hi">आवाज़ नहीं चली। इंटरनेट देखकर दोबारा दबाइए।</span><small>The sound didn't play. Check the internet and press again.</small></p>}
          <div className="controls">
            {index > 0 && <button className="button quiet" onClick={() => goTo(index - 1)}><Icon name="back" /><span lang="hi">पीछे</span><small>Back</small></button>}
            <button className="button listen" onClick={() => (playing ? audio.current?.pause() : void play())}>
              <Icon name={playing ? "pause" : "speaker"} />
              {playing ? <><span lang="hi">रोकें</span><small>Pause</small></> : <><span lang="hi">सुनें</span><small>Listen</small></>}
            </button>
            <button className={quizNext ? "button quiet wide" : "button quiet"} onClick={() => goTo(index + 1)}>
              <Icon name={quizNext ? "quiz" : "next"} />
              <span lang="hi">{quizNext ? "क्विज़ शुरू करें" : "आगे"}</span><small>{quizNext ? "Start the quiz" : "Next"}</small>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
