"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { markRead } from "@/lib/reading";
import { useEffect, useRef, useState } from "react";
import type { Story } from "@/lib/story";
import { artwork, Icon } from "../../art";
import { Quiz } from "./quiz";

export function Reader({ pages, language, quiz }: Pick<Story, "pages" | "language" | "quiz">) {
  const { id } = useParams<{ id: string }>();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [problem, setProblem] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const turnedPage = useRef(false);
  const finished = index === pages.length;
  const quizNext = index === pages.length - 1 && quiz.length > 0;
  const art = artwork(id, index);

  async function play() {
    setProblem(false);
    try {
      const player = audio.current;
      if (!player) return;
      // A failed download stays failed until the browser reloads the source.
      if (player.error) player.load();
      await player.play();
    } catch (error) {
      // A page turn can cancel audio. Some mobile browsers also require a fresh tap.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setPlaying(false);
      if (!(error instanceof DOMException && error.name === "NotAllowedError")) setProblem(true);
    }
  }

  useEffect(() => {
    if (location.hash === "#listen") void play();
    if (location.hash === "#quiz" && quiz.length) setIndex(pages.length);
  }, [pages.length, quiz.length]);

  function goTo(next: number) {
    turnedPage.current = true;
    const player = audio.current;
    const keepPlaying = !finished && (playing || player?.ended);
    player?.pause();
    setPlaying(false);
    setProblem(false);
    setIndex(next);
    // Opening the quiz directly should never award a reading streak.
    if (next === pages.length) { markRead(id); return; }
    if (!player) return;
    player.src = pages[next].audio;
    if (keepPlaying) void play();
  }

  useEffect(() => {
    if (turnedPage.current) text.current?.focus({ preventScroll: true });
  }, [index]);

  return (
    <div className="reader">
      <audio ref={audio} src={pages[0].audio} preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => { setPlaying(false); setProblem(true); }} />
      {finished ? (
        <div className="quiz-wrap">
          {quiz.length > 0 ? <Quiz questions={quiz} language={language} /> : (
            <p className="done" ref={text} tabIndex={-1}><span lang="hi">कहानी पूरी हुई। शाबाश!</span><small>The end. Well done!</small></p>
          )}
          <div className="again">
            <button className="button quiet" onClick={() => goTo(0)}><span lang="hi">फिर से पढ़ें</span><small>Read again</small></button>
            <Link className="button quiet" href="/"><span lang="hi">सब कहानियाँ</span><small>All stories</small></Link>
          </div>
        </div>
      ) : (
        <>
          <div className="spread">
            <img src={`/art/${art.image}.webp`} alt={art.alt} />
            <div className="leaf">
              <p className="count" aria-label={`Page ${index + 1} of ${pages.length}`}><Icon name="book" /> {index + 1} / {pages.length}</p>
              <p className="page" lang={language} ref={text} tabIndex={-1}>{pages[index].text}</p>
            </div>
          </div>
          {problem && <p className="problem" role="alert"><span lang="hi">आवाज़ नहीं चली। इंटरनेट देखकर दोबारा दबाइए।</span><small>The sound didn't play. Check the internet and press again.</small></p>}
          <div className="controls">
            <button className="button quiet" onClick={() => goTo(index - 1)} disabled={index === 0}><span lang="hi">पीछे</span><small>Back</small></button>
            <button className="button listen" onClick={() => (playing ? audio.current?.pause() : void play())}>
              {playing ? <><span lang="hi">रोकें</span><small>Pause</small></> : <><span lang="hi">सुनें</span><small>Listen</small></>}
            </button>
            <button className="button quiet" onClick={() => goTo(index + 1)}>
              <span lang="hi">{quizNext ? "खेलें" : "आगे"}</span><small>{quizNext ? "Quiz" : "Next"}</small>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
