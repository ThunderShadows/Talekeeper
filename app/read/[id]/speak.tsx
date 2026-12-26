import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FORMATS, MAX_ANSWER_SECONDS, baseType } from "@/lib/recording";
import { silentClip } from "@/lib/silence";
import styles from "./quiz.module.css";

type Message = { hi: string; en: string };
const messages = {
  blocked: { hi: "माइक बंद है। ऊपर से जवाब चुनिए।", en: "The microphone is off. Tap an answer above." },
  unclear: { hi: "ठीक से समझ नहीं आया। फिर से बोलिए या ऊपर से जवाब चुनिए।", en: "I didn't catch that. Say it again, or tap an answer above." },
  failed: { hi: "अभी सुन नहीं पा रहे। ऊपर से जवाब चुनिए।", en: "I can't listen right now. Tap an answer above." },
  over: { hi: "आज बोलकर जवाब देना पूरा हो गया। ऊपर से जवाब चुनिए।", en: "Spoken answers are finished for today. Tap an answer above." },
} satisfies Record<string, Message>;

const canRecord = () => typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia && FORMATS.find((f) => MediaRecorder.isTypeSupported(f.mime));

/** Lets a child say an answer. Anything unclear is asked again, and tapping always works. */
export function Speak({ question, over, onOver, onAnswer }: { question: number; over: boolean; onOver: () => void; onAnswer: (option: number) => void }) {
  const { id } = useParams<{ id: string }>();
  const [step, setStep] = useState<"ready" | "asking" | "listening" | "checking">("ready");
  const [problem, setProblem] = useState<Message | null>(null);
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

  function stuck(message: Message) {
    setProblem(message);
    setStep("ready");
  }

  async function check(clip: Blob, signal: AbortSignal) {
    setStep("checking");
    try {
      const silent = await silentClip(clip);
      if (signal.aborted) return;
      if (silent) return stuck(messages.unclear);
      const response = await fetch(`/api/stories/${id}/answer?question=${question}`, { method: "POST", headers: { "Content-Type": clip.type }, body: clip, signal });
      if (response.status === 429 && !signal.aborted) return onOver();
      if (!response.ok) throw new Error(`Answer check failed: ${response.status}`);
      const reply = (await response.json()) as { heard: string; option: number | null };
      if (signal.aborted) return;
      if (reply.option !== null) return onAnswer(reply.option);
      setHeard(reply.heard);
      stuck(messages.unclear);
    } catch (error) {
      if (signal.aborted) return;
      console.error(error);
      stuck(messages.failed);
    }
  }

  async function listen() {
    const signal = gone.current!.signal;
    setProblem(null);
    setHeard("");
    const format = canRecord();
    if (!format) return stuck(messages.failed);
    setStep("asking");
    let media: MediaStream;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    } catch {
      if (!signal.aborted) stuck(messages.blocked);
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
        else stuck(messages.unclear);
      };
      recorder.current = next;
      next.start();
      setStep("listening");
    } catch (error) {
      console.error(error);
      release();
      stuck(messages.failed);
    }
  }

  if (over) return <div role="status" className={styles.feedback}><span lang="hi">{messages.over.hi}</span><small>{messages.over.en}</small></div>;

  return (
    <>
      <div role="status" className={styles.feedback}>
        {problem && <><span lang="hi">{problem.hi}</span><small>{problem.en}</small></>}
        {problem && heard && <small>“{heard}”</small>}
      </div>
      <button className={step === "listening" ? "button" : "button quiet"} disabled={step === "asking" || step === "checking"}
        onClick={() => (step === "listening" ? recorder.current?.stop() : void listen())}>
        {step === "ready" && <><span lang="hi">बोलकर जवाब दीजिए</span><small>Say your answer</small></>}
        {step === "asking" && <><span lang="hi">माइक की अनुमति दें</span><small>Allow the microphone</small></>}
        {step === "listening" && <><span lang="hi">सुन रहे हैं… बोलकर दबाइए</span><small>Listening. Press when you&apos;re done</small></>}
        {step === "checking" && <><span lang="hi">समझ रहे हैं…</span><small>Checking your answer…</small></>}
      </button>
    </>
  );
}
