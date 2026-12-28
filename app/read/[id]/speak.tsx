import { useEffect, useRef, useState } from "react";
import { FORMATS, MAX_ANSWER_SECONDS, baseType } from "@/lib/recording";
import { silentClip } from "@/lib/silence";
import type { Words } from "@/lib/setup";
import { W } from "@/lib/words";
import { useLanguage } from "../../use-language";
import styles from "./quiz.module.css";

const canRecord = () => typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia && FORMATS.find((f) => MediaRecorder.isTypeSupported(f.mime));

/** Lets a child say an answer. Anything unclear is asked again, and tapping always works. */
export function Speak({ story, question, over, onOver, onAnswer }: { story: string; question: number; over: boolean; onOver: () => void; onAnswer: (option: number) => void }) {
  const [step, setStep] = useState<"ready" | "asking" | "listening" | "checking">("ready");
  const [problem, setProblem] = useState<Words | null>(null);
  const { t } = useLanguage();
  const [heard, setHeard] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  // Set when the child taps an answer or leaves, so a late reply is ignored and the microphone is turned off.
  const gone = useRef<AbortController | null>(null);

  useEffect(() => {
    const leaving = new AbortController();
    gone.current = leaving;
    return () => {
      leaving.abort();
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  function stuck(message: Words) {
    setProblem(message);
    setStep("ready");
  }

  async function check(clip: Blob, signal: AbortSignal) {
    setStep("checking");
    try {
      const silent = await silentClip(clip);
      if (signal.aborted) return;
      if (silent) return stuck(W.unclear);
      const response = await fetch(`/api/stories/${story}/answer?question=${question}`, { method: "POST", headers: { "Content-Type": clip.type }, body: clip, signal });
      if (response.status === 429 && !signal.aborted) return onOver();
      if (!response.ok) throw new Error(`Answer check failed: ${response.status}`);
      const reply = (await response.json()) as { heard: string; option: number | null };
      if (signal.aborted) return;
      if (reply.option !== null) return onAnswer(reply.option);
      setHeard(reply.heard);
      stuck(W.unclear);
    } catch (error) {
      if (signal.aborted) return;
      console.error(error);
      stuck(W.cantListen);
    }
  }

  async function listen() {
    const signal = gone.current!.signal;
    setProblem(null);
    setHeard("");
    const format = canRecord();
    if (!format) return stuck(W.cantListen);
    setStep("asking");
    let media: MediaStream;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    } catch {
      if (!signal.aborted) stuck(W.micOff);
      return;
    }
    const release = () => media.getTracks().forEach((track) => track.stop());
    if (signal.aborted) return release();
    try {
      const chunks: Blob[] = [];
      const next = new MediaRecorder(media, { mimeType: format.mime, audioBitsPerSecond: format.bitrate });
      const timer = setTimeout(() => { if (next.state === "recording") next.stop(); }, MAX_ANSWER_SECONDS * 1000);
      next.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      next.onstop = () => {
        clearTimeout(timer);
        release();
        if (signal.aborted) return;
        const clip = new Blob(chunks, { type: baseType(next.mimeType || format.mime) });
        if (clip.size > 0) void check(clip, signal);
        else stuck(W.unclear);
      };
      recorder.current = next;
      next.start();
      setStep("listening");
    } catch (error) {
      console.error(error);
      release();
      stuck(W.cantListen);
    }
  }

  if (over) return <div role="status" className={styles.feedback}>{t(W.spokenOver)}</div>;

  return (
    <>
      <div role="status" className={styles.feedback}>
        {problem && t(problem)}
        {problem && heard && <small>“{heard}”</small>}
      </div>
      <button className={step === "listening" ? "button" : "button quiet"} disabled={step === "asking" || step === "checking"}
        onClick={() => (step === "listening" ? recorder.current?.stop() : void listen())}>
        {step === "ready" && t(W.sayAnswer)}
        {step === "asking" && t(W.allowMic)}
        {step === "listening" && t(W.listening)}
        {step === "checking" && t(W.checking)}
      </button>
    </>
  );
}
