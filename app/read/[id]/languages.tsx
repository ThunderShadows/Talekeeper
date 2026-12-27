"use client";

import { useEffect, useRef, useState } from "react";
import type { ShelfItem } from "@/lib/shelf";
import type { Story } from "@/lib/story";
import type { Words } from "@/lib/setup";
import { W } from "@/lib/words";
import { useLanguage } from "../../use-language";
import { Reader } from "./reader";

type Book = Pick<Story, "id" | "title" | "language" | "pages" | "quiz">;
type Choice = { code: string; name: string };
type Reply = { status: "working" | "done" | "failed"; story?: Book; problem?: string; step?: keyof typeof steps };
const steps = { translating: W.translating, checking: W.checkingTranslation, narrating: W.narrating };

/** The reader, with a choice of other languages. The original is always what opens first. */
export function Languages({ book, name, choices, samples }: { book: Book; name: string; choices: Choice[]; samples: ShelfItem[] }) {
  const { t } = useLanguage();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [translated, setTranslated] = useState<Book | null>(null);
  const [step, setStep] = useState<keyof typeof steps>("translating");
  const [problem, setProblem] = useState<Words | null>(null);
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
      setProblem(reply.problem === "day-limit" ? W.translationsOver : reply.problem === "credits" || reply.problem === "setup" ? W.translationPaused : W.translationFailed);
    } catch (error) {
      console.error(error);
      if (mine === turn.current) setProblem(W.translationFailed);
    }
  }

  function original() {
    turn.current++;
    setChoice(null);
    setTranslated(null);
    setProblem(null);
  }

  const back = <button className="button quiet" onClick={original}>{t(W.original)}<small lang={book.language}>{name}</small></button>;

  if (choice && !translated) {
    return (
      <div className="translating">
        {problem ? (
          <>
            <p className="problem" role="alert">{t(problem)}</p>
            {problem !== W.translationsOver && <button className="button" onClick={() => void open(choice, true)}>{t(W.tryAgain)}</button>}
          </>
        ) : (
          <div className="working" role="status">
            <span className="pulse" aria-hidden="true" />
            <p className="hint"><strong lang={choice.code}>{choice.name}</strong><br />{t(steps[step])}</p>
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
          <p className="label">{t(W.automatic)}</p>
        </div>
      )}
      <Reader key={shown.id} pages={shown.pages} language={shown.language} quiz={shown.quiz} answersFrom={shown.id} samples={samples} />
      {translated ? <div className="languages">{back}</div> : (
        <details className="languages">
          <summary className="button quiet">{t(W.otherLanguage)}</summary>
          <div>
            {choices.map((one) => <button key={one.code} className="button quiet" lang={one.code} onClick={() => void open(one)}>{one.name}</button>)}
          </div>
        </details>
      )}
    </>
  );
}
