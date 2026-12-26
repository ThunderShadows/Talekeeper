import { useParams } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { storyCheck } from "@/lib/check";
import { saveScore, starsFor } from "@/lib/scores";
import { loadSetup, parseSetup } from "@/lib/setup";
import type { QuizQuestion } from "@/lib/story";
import styles from "./quiz.module.css";
import { Speak } from "./speak";

/** `children` show under the score. */
export function Quiz({ questions: all, language, answersFrom, children }: { questions: QuizQuestion[]; language: string; answersFrom: string; children?: ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const questions = storyCheck(id, all);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [tapOnly, setTapOnly] = useState(false);
  // The quiz only opens after a tap, so the phone's own setting can be read straight away.
  const [sayFirst] = useState(() => parseSetup(loadSetup()).quiz === "say");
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

  if (!question) {
    const perfect = score === questions.length;
    return (
      <section className={styles.quiz}>
        <div className={styles.result}>
          <div aria-hidden="true">{results.map(({ right }) => (right ? "★★" : "★☆"))}</div>
          <h2 ref={heading} tabIndex={-1}>
            <span lang="hi">{perfect ? "वाह! सारे जवाब सही!" : "शाबाश! आपने कोशिश की।"}</span>
            <small>{perfect ? "You got them all!" : "Thanks for playing!"}</small>
            {starsFor(results.map(({ right }) => ({ best: right })))} / {questions.length * 2} ★
          </h2>
        </div>
        {children}
        <button className="button quiet" onClick={() => { setAnswers([]); setIndex(0); }}>
          <span lang="hi">फिर से खेलें</span><small>Play again</small>
        </button>
      </section>
    );
  }

  const choose = (option: number) => setAnswers(previous => previous.length === index ? [...previous, option] : previous);
  const last = index === questions.length - 1;
  const speak = !answered && <Speak key={index} story={answersFrom} question={question.at} over={tapOnly} onOver={() => setTapOnly(true)} onAnswer={choose} />;
  return (
    <section className={styles.quiz} aria-labelledby="quiz-question">
      <div className={styles.prompt}>
        <div className={styles.count}>
          <span><span lang="hi">कहानी का खेल</span> · Story check</span>
          <span>{index + 1} / {questions.length}</span>
        </div>
        <h2 id="quiz-question" ref={heading} tabIndex={-1} lang={language}>{question.question}</h2>
      </div>
      {sayFirst && speak}
      {question.options.map((option, i) => {
        const correct = answered && i === question.answerIndex;
        return (
          <button key={i} className={styles.answer} lang={language} disabled={answered}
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
          ? <><span lang="hi">बिल्कुल सही!</span> Well done! <strong>+2 ★</strong></>
          : <><span lang="hi">सही जवाब</span> · Answer <strong lang={language}>{question.options[question.answerIndex]}</strong><span lang="hi">कोशिश के लिए</span> · For trying <strong>+1 ★</strong></>)}
      </div>
      {answered && (
        <button ref={next} aria-describedby="quiz-feedback" className="button" onClick={() => {
          // Saved before the result shows, because what comes under it depends on the stars.
          if (last) saveScore(id, results);
          setIndex(index + 1);
        }}>
          <span lang="hi">{last ? "नतीजा देखें" : "अगला सवाल"}</span>
          <small>{last ? "See my stars" : "Next question"}</small>
        </button>
      )}
    </section>
  );
}
