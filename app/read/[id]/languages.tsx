"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { translatorFor } from "@/lib/languages";
import type { ShelfItem } from "@/lib/shelf";
import type { PagePicture } from "@/lib/seed";
import type { Story } from "@/lib/story";
import { type Words, isSetupLanguage, loadSetup, parseSetup } from "@/lib/setup";
import { W } from "@/lib/words";
import { ShareStory } from "../../share-story";
import { LanguageGrid } from "../../language-grid";
import { Icon } from "../../ui-icon";
import { currentLanguage, setLanguage, useLanguage } from "../../use-language";
import { HowMade, type Made } from "./how-made";
import { Reader } from "./reader";

type Book = Pick<Story, "id" | "title" | "language" | "pages" | "quiz">;
type Choice = { code: string; name: string };
type Reply = { status: "working" | "done" | "failed"; story?: Book; problem?: string; step?: keyof typeof steps };
const steps = { translating: W.translating, checking: W.checkingTranslation, narrating: W.narrating };

/** Menu languages first, because those are the ones a family has chosen from before. */
const FIRST = ["hi-IN", "kn-IN", "en-IN"];
const place = ({ code }: Choice) => (FIRST.includes(code) ? FIRST.indexOf(code) : FIRST.length);

/**
 * The book in the app's language when that version is already made, and a choice of others. Looking for a version never
 * makes one. Only choosing a language does, because that costs credits. `labels` go under the title.
 * `titles` are a sample's titles on the home screen, so the book keeps the same name here.
 */
export function Languages({ book, name, choices, samples, labels, picture, pictures, titles, shelf, how }: { book: Book; name: string; choices: Choice[]; samples: ShelfItem[]; labels: ReactNode; picture: ReactNode; pictures?: PagePicture[]; titles?: Words; shelf: ShelfItem; how: Made }) {
  const { language, t } = useLanguage();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [translated, setTranslated] = useState<Book | null>(null);
  const [step, setStep] = useState<keyof typeof steps>("translating");
  const [problem, setProblem] = useState<Words | null>(null);
  /** Until we know which version to open, nothing can be pressed or played. */
  const [looking, setLooking] = useState(true);
  const [missing, setMissing] = useState<Choice | null>(null);
  // Changes when another language is chosen or the page closes, so a late reply is ignored.
  const turn = useRef(0);
  const link = useRef<{ lang: string | null; app: string } | null>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);

  // The home screen can open a book with its languages showing.
  useEffect(() => {
    if (looking || location.hash !== "#languages") return;
    history.replaceState(history.state, "", location.pathname + location.search);
    if (!menu.current) return;
    menu.current.open = true;
    menu.current.scrollIntoView({ block: "center" });
  }, [looking]);

  useEffect(() => {
    const mine = ++turn.current;
    // Read again here, because the first drawing on a phone still has the server's English.
    // A shared link names the version that was being read. Choosing an app language after that takes over.
    if (link.current === undefined) {
      const lang = new URLSearchParams(location.search).get("lang");
      // Someone new gets the buttons in that language too.
      if (isSetupLanguage(lang) && !parseSetup(loadSetup()).language) setLanguage(lang);
      link.current = { lang, app: currentLanguage() };
    }
    const app = currentLanguage();
    if (link.current && link.current.app !== app) link.current = null;
    const shared = [book.language, ...choices.map(({ code }) => code)].find((code) => code === link.current?.lang);
    const wanted = choices.find(({ code }) => code === (shared ?? app));
    reset();
    if (!wanted) return setLooking(false);
    setLooking(true);
    fetch(`/api/stories/${book.id}/translation?language=${wanted.code}`, { cache: "no-store", signal: AbortSignal.timeout(6000) })
      .then((reply) => reply.json() as Promise<Reply>)
      .catch((error) => { console.error(error); return null; })
      .then((reply) => {
        if (mine !== turn.current) return;
        if (reply?.status === "done" && reply.story) setTranslated(reply.story);
        else if (wanted.code === app) setMissing(wanted);
        setLooking(false);
      });
    return () => { turn.current++; };
  }, [language, book.id]); // `choices` is a new list on every drawing, but never changes for a book.

  function reset() {
    setChoice(null);
    setTranslated(null);
    setProblem(null);
    setMissing(null);
  }

  async function open(next: Choice, retry = false) {
    const mine = ++turn.current;
    const url = `/api/stories/${book.id}/translation?language=${next.code}`;
    if (menu.current) menu.current.open = false;
    reset();
    setLooking(false);
    setChoice(next);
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
      if (reply.status === "done" && reply.story) {
        setTranslated(reply.story);
        return heading.current?.focus();
      }
      setProblem(reply.problem === "day-limit" ? W.translationsOver : reply.problem === "credits" || reply.problem === "setup" ? W.translationPaused : W.translationFailed);
    } catch (error) {
      console.error(error);
      if (mine === turn.current) setProblem(W.translationFailed);
    }
  }

  function original() {
    turn.current++;
    if (menu.current) menu.current.open = false;
    reset();
    setLooking(false);
    heading.current?.focus();
  }

  const shown = translated ?? book;
  const title = titles?.[shown.language as keyof Words] ?? shown.title;
  const others = [{ code: book.language, name }, ...choices].filter(({ code }) => code !== shown.language).sort((a, b) => place(a) - place(b));
  return (
    <>
      <h1 lang={shown.language} dir="auto" ref={heading} tabIndex={-1} aria-busy={looking}>{title}</h1>
      {labels}
      {translated && <p className="label">{t(W.automatic)}</p>}
      {choice && !translated ? (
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
          <button className="button quiet" onClick={original}>{t(W.original)}</button>
        </div>
      ) : (
        <>
          {missing && <p className="missing">{t(W.notYet)} <button onClick={() => void open(missing)}>{t(W.translateIt)}</button></p>}
          <details className="languages" ref={menu}>
            <summary className="button quiet"><Icon name="language" /> {t(W.otherLanguage)}</summary>
            <LanguageGrid codes={others.map(({ code }) => code)} onChoose={(code) => {
              const one = others.find((other) => other.code === code);
              if (one) code === book.language ? original() : void open(one);
            }} />
          </details>
          <div className="spread">
            <Reader key={shown.id} cover={picture} pictures={pictures} pages={shown.pages} language={shown.language} quiz={shown.quiz} answersFrom={shown.id} samples={samples} waiting={looking} />
          </div>
        </>
      )}
      <HowMade made={how} translator={translated ? translatorFor(book.language, translated.language) : null} voice={!!shown.pages[0].audio} quiz={shown.quiz.length > 0} />
      <ShareStory story={{ ...shelf, title, language: shown.language }} />
    </>
  );
}
