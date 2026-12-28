import { useParams } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { storyCheck } from "@/lib/check";
import { celebrate } from "@/lib/celebrate";
import { PICK_STARS, loadScores, parseScores, saveScore, starsFor, totalStars } from "@/lib/scores";
import { loadSetup, parseSetup } from "@/lib/setup";
import type { ShelfItem } from "@/lib/shelf";
import type { QuizQuestion } from "@/lib/story";
import { W } from "@/lib/words";
import { useLanguage } from "../../use-language";
import { NextSteps } from "./next-steps";
import styles from "./quiz.module.css";
import rewards from "./rewards.module.css";
import { Speak } from "./speak";
import { StarCounter } from "./star-counter";

/** `readAgain` goes back to the first page. It is the last choice on every screen here. */
export function Quiz({ questions: all, language, answersFrom, samples, readAgain }: { questions: QuizQuestion[]; language: string; answersFrom: string; samples: ShelfItem[]; readAgain: ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const questions = storyCheck(id, all);
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [tapOnly, setTapOnly] = useState(false);
  // The quiz only opens after a tap, so the phone's own setting can be read straight away.
  const [sayFirst] = useState(() => parseSetup(loadSetup()).quiz === "say");
  const [unlocked, setUnlocked] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const question = questions[index];
  const selected = answers[index];
  const answered = selected !== undefined;
  const results = answers.map((answer, i) => ({ right: answer === questions[i].answerIndex, measures: questions[i].measures }));
  const score = results.filter(({ right }) => right).length;

  useEffect(() => {
    if (answered) next.current?.focus();
    else heading.current?.focus();
  }, [index, answered]);

  const finished = !question;
  const perfect = score === questions.length;
  useEffect(() => {
    if (finished && perfect && heading.current) return celebrate(heading.current);
  }, [finished, perfect]);

  if (!question) {
    return (
      <section className={styles.quiz}>
        <div className={styles.result}>
          <div aria-hidden="true">{results.flatMap(({ right }) => (right ? "★★" : "★☆").split("")).map((star, i) => <span key={i} style={{ animationDelay: `${i * 0.18}s` }}>{star}</span>)}</div>
          <h2 ref={heading} tabIndex={-1}>
            <span className={styles.praise}>{t(perfect ? W.allRight : W.tried)}</span>
            {starsFor(results.map(({ right }) => ({ best: right })))} / {questions.length * 2} ★
          </h2>
        </div>
        <NextSteps id={id} samples={samples} unlocked={unlocked}>
          <button className="button quiet" onClick={() => { setAnswers([]); setIndex(0); }}>{t(W.playAgain)}</button>
          {readAgain}
        </NextSteps>
      </section>
    );
  }

  const choose = (option: number) => setAnswers(previous => previous.length === index ? [...previous, option] : previous);
  const stars = (some: typeof results) => starsFor(some.map(({ right }) => ({ best: right })));
  const last = index === questions.length - 1;
  const speak = !answered && <Speak key={index} story={answersFrom} question={question.at} over={tapOnly} onOver={() => setTapOnly(true)} onAnswer={choose} />;
  return (
    <section className={styles.quiz} aria-labelledby="quiz-question">
      <div className={styles.prompt}>
        <div className={styles.count}>
          <span>{t(W.storyCheck)}</span>
          <span>{index + 1} / {questions.length}</span>
        </div>
        <h2 id="quiz-question" ref={heading} tabIndex={-1} lang={language} dir="auto">{question.question}</h2>
      </div>
      {sayFirst && speak}
      {question.options.map((option, i) => {
        const correct = answered && i === question.answerIndex;
        return (
          <button key={i} className={`${styles.answer} ${rewards.answer}`} lang={language} dir="auto" disabled={answered}
            data-correct={correct} data-selected={i === selected}
            onClick={() => choose(i)}>
            <span aria-hidden="true">{correct ? "✓" : i === selected ? "×" : i + 1}</span>
            {option}
          </button>
        );
      })}
      {!sayFirst && speak}
      <div id="quiz-feedback" role="status" className={styles.feedback}>
        {answered && (selected === question.answerIndex
          ? <>{t(W.right)} <strong>+2 ★</strong><span className={styles.burst} aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ rotate: `${i * 60}deg` }}><b>★</b></i>)}</span></>
          : <>{t(W.answer)} <strong lang={language} dir="auto">{question.options[question.answerIndex]}</strong>{t(W.forTrying)} <strong>+1 ★</strong></>)}
        {answered && <StarCounter key={index} before={stars(results.slice(0, index))} now={stars(results)} most={questions.length * 2} />}
      </div>
      {answered && (
        <button ref={next} aria-describedby="quiz-feedback" className="button" onClick={() => {
          // Saved before the result shows, because what comes under it depends on the stars.
          if (last) {
            const total = () => totalStars(parseScores(loadScores()));
            const before = total();
            saveScore(id, results);
            setUnlocked(before < PICK_STARS && total() >= PICK_STARS);
          }
          setIndex(index + 1);
        }}>
          {t(last ? W.seeStars : W.nextQuestion)}
        </button>
      )}
      {readAgain}
    </section>
  );
}
