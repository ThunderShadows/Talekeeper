"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { markRead } from "@/lib/reading";
import { useEffect, useRef, useState } from "react";
import type { StoryPage } from "@/lib/story";

export function Reader({ pages, language }: { pages: StoryPage[]; language: string }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [problem, setProblem] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const finished = index === pages.length;

  async function play() {
    setProblem(false);
    try {
      await audio.current?.play();
    } catch (error) {
      // Turning the page while sound is loading cancels the old page, which is not a problem.
      if (!(error instanceof DOMException && error.name === "AbortError")) setProblem(true);
    }
  }

  function goTo(next: number) {
    const keepPlaying = playing || (audio.current?.ended ?? false);
    setProblem(false);
    setIndex(next);
    const player = audio.current;
    if (!player) return;
    player.pause();
    if (next >= pages.length) return;
    player.src = pages[next].audio;
    // Once a child has started listening, the next page reads itself.
    if (keepPlaying) void play();
  }

  useEffect(() => {
    if (index > 0) text.current?.focus({ preventScroll: true });
  }, [index]);

  const { id } = useParams<{ id: string }>();
  useEffect(() => {
    if (finished) markRead(id);
  }, [finished, id]);

  return (
    <div className="reader">
      <audio ref={audio} src={pages[0].audio} preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setProblem(true)} />

      {finished ? (
        <>
          <p className="done" ref={text} tabIndex={-1}><span lang="hi">कहानी पूरी हुई। शाबाश!</span><small>The end. Well done!</small></p>
          <button className="button" onClick={() => goTo(0)}><span lang="hi">फिर से पढ़ें</span><small>Read again</small></button>
          <Link className="button quiet" href="/"><span lang="hi">सब कहानियाँ</span><small>All stories</small></Link>
        </>
      ) : (
        <>
          <p className="count" aria-label={`Page ${index + 1} of ${pages.length}`}>{index + 1} / {pages.length}</p>
          <p className="page" lang={language} ref={text} tabIndex={-1}>{pages[index].text}</p>
          {problem && <p className="problem" role="alert"><span lang="hi">आवाज़ नहीं चली। इंटरनेट देखकर दोबारा दबाइए।</span><small>The sound didn't play. Check the internet and press again.</small></p>}
          <div className="controls">
            <button className="button quiet" onClick={() => goTo(index - 1)} disabled={index === 0}><span lang="hi">पीछे</span><small>Back</small></button>
            <button className="button" onClick={() => (playing ? audio.current?.pause() : void play())}>
              {playing ? <><span lang="hi">रोकें</span><small>Pause</small></> : <><span lang="hi">सुनें</span><small>Listen</small></>}
            </button>
            <button className="button quiet" onClick={() => goTo(index + 1)}><span lang="hi">आगे</span><small>Next</small></button>
          </div>
        </>
      )}
    </div>
  );
}
