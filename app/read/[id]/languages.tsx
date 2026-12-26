"use client";

import { useEffect, useRef, useState } from "react";
import type { ShelfItem } from "@/lib/shelf";
import type { Story } from "@/lib/story";
import { Reader } from "./reader";

type Book = Pick<Story, "id" | "title" | "language" | "pages" | "quiz">;
type Choice = { code: string; name: string };
type Reply = { status: "working" | "done" | "failed"; story?: Book; problem?: string; step?: keyof typeof steps };
type Message = { hi: string; en: string };

const steps = {
  translating: { hi: "Sarvam से अनुवाद हो रहा है… लगभग एक मिनट", en: "Translating with Sarvam… about a minute" },
  checking: { hi: "अनुवाद जाँचा जा रहा है…", en: "Checking the translation against the story…" },
  narrating: { hi: "किताब की आवाज़ बन रही है… बस हो ही गया", en: "Adding the narration… nearly done" },
} satisfies Record<string, Message>;

const messages = {
  limit: { hi: "आज के नए अनुवाद पूरे हो गए। कल फिर कोशिश करें।", en: "Today's new translations are finished. Please try again tomorrow." },
  paused: { hi: "अभी अनुवाद नहीं हो सकता। थोड़ी देर बाद कोशिश करें।", en: "We can't translate right now. Please try again later." },
  failed: { hi: "अनुवाद नहीं हो सका। इंटरनेट देखकर दोबारा कोशिश करें।", en: "The translation didn't work. Check the internet and try again." },
} satisfies Record<string, Message>;

/** The reader, with a choice of other languages. The original is always what opens first. */
export function Languages({ book, name, choices, samples }: { book: Book; name: string; choices: Choice[]; samples: ShelfItem[] }) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [translated, setTranslated] = useState<Book | null>(null);
  const [step, setStep] = useState<keyof typeof steps>("translating");
  const [problem, setProblem] = useState<Message | null>(null);
  // Changes when another language is chosen or the page closes, so a late reply is ignored.
  const turn = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => { turn.current++; }, []);
  useEffect(() => { if (translated) heading.current?.focus(); }, [translated]);

  async function open(next: Choice, retry = false) {
    const mine = ++turn.current;
    const url = `/api/stories/${book.id}/translation?language=${next.code}`;
    setChoice(next);
    setTranslated(null);
    setProblem(null);
    setStep("translating");
    try {
      let reply = (await (await fetch(retry ? `${url}&retry=true` : url, { method: "POST" })).json()) as Reply;
      // Someone may have hit a problem with this language earlier. Choosing it again is a new try,
      // except when credits or setup are the problem. Then only the button tries again.
      if (reply.status === "failed" && (reply.problem === "failed" || reply.problem === "busy") && !retry && mine === turn.current) return void open(next, true);
      let missed = 0;
      const giveUp = Date.now() + 6 * 60 * 1000;
      while (reply.status === "working" && mine === turn.current && Date.now() < giveUp) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        try {
          reply = (await (await fetch(url, { cache: "no-store" })).json()) as Reply;
          missed = 0;
          if (mine === turn.current && reply.step) setStep(reply.step);
        } catch (error) {
          // One lost check on a weak connection shouldn't end the wait.
          if (++missed >= 5) throw error;
        }
      }
      if (mine !== turn.current) return;
      if (reply.status === "done" && reply.story) return setTranslated(reply.story);
      setProblem(reply.problem === "day-limit" ? messages.limit : reply.problem === "credits" || reply.problem === "setup" ? messages.paused : messages.failed);
    } catch (error) {
      console.error(error);
      if (mine === turn.current) setProblem(messages.failed);
    }
  }

  function original() {
    turn.current++;
    setChoice(null);
    setTranslated(null);
    setProblem(null);
  }

  const back = <button className="button quiet" onClick={original}><span lang={book.language}>{name}</span><small>Back to the original</small></button>;

  if (choice && !translated) {
    return (
      <div className="translating">
        {problem ? (
          <>
            <p className="problem" role="alert"><span lang="hi">{problem.hi}</span><small>{problem.en}</small></p>
            {problem !== messages.limit && <button className="button" onClick={() => void open(choice, true)}><span lang="hi">फिर से कोशिश करें</span><small>Try again</small></button>}
          </>
        ) : (
          <div className="working" role="status">
            <span className="pulse" aria-hidden="true" />
            <p className="hint"><strong lang={choice.code}>{choice.name}</strong><br /><span lang="hi">{steps[step].hi}</span><small>{steps[step].en}</small></p>
          </div>
        )}
        {back}
      </div>
    );
  }

  const shown = translated ?? book;
  return (
    <>
      {translated && (
        <div className="translated">
          <h2 lang={translated.language} ref={heading} tabIndex={-1}>{translated.title}</h2>
          <p className="label">Automatic translation by Sarvam. It may have mistakes. · <span lang="hi">अपने-आप किया गया अनुवाद। इसमें गलतियाँ हो सकती हैं।</span></p>
        </div>
      )}
      <Reader key={shown.id} pages={shown.pages} language={shown.language} quiz={shown.quiz} answersFrom={shown.id} samples={samples} />
      {translated ? <div className="languages">{back}</div> : (
        <details className="languages">
          <summary className="button quiet"><span lang="hi">दूसरी भाषा में पढ़ें</span><small>Read in another language</small></summary>
          <div>
            {choices.map((one) => <button key={one.code} className="button quiet" lang={one.code} onClick={() => void open(one)}>{one.name}</button>)}
          </div>
        </details>
      )}
    </>
  );
}
