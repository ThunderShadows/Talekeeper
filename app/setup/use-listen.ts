import { useEffect, useRef, useState } from "react";
import { FORMATS, MAX_ANSWER_SECONDS, baseType } from "@/lib/recording";
import type { Answers } from "@/lib/setup";
import { silentClip } from "@/lib/silence";

export type Trouble = "blocked" | "unclear" | "failed" | "over";
type Result = { heard: string; answers: Answers };

/** Records a short answer and asks the server which tiles it matches. Leaving the screen turns the microphone off. */
export function useListen(onHeard: (result: Result) => void) {
  const [step, setStep] = useState<"ready" | "asking" | "listening" | "checking">("ready");
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const leaving = useRef<AbortController | null>(null);

  /** Drops an answer that is on its way, for example because the parent tapped a tile. */
  function cancel() {
    leaving.current?.abort();
    leaving.current = null;
    if (recorder.current?.state === "recording") recorder.current.stop();
    setStep("ready");
    setTrouble(null);
  }
  useEffect(() => () => {
    leaving.current?.abort();
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  function stuck(why: Trouble) {
    setTrouble(why);
    setStep("ready");
  }

  async function check(clip: Blob, signal: AbortSignal) {
    setStep("checking");
    try {
      const silent = await silentClip(clip);
      if (signal.aborted) return;
      if (silent) return stuck("unclear");
      const response = await fetch("/api/setup/answer", { method: "POST", headers: { "Content-Type": clip.type }, body: clip, signal });
      const reply = (await response.json()) as Result & { problem?: string };
      if (signal.aborted) return;
      if (reply.problem === "limit") return stuck("over");
      if (!response.ok) throw new Error(`Setup answer failed: ${response.status}`);
      if (Object.keys(reply.answers).length === 0) return stuck("unclear");
      setStep("ready");
      onHeard(reply);
    } catch (error) {
      if (signal.aborted) return;
      console.error(error);
      stuck("failed");
    }
  }

  async function start() {
    const mine = new AbortController();
    leaving.current?.abort();
    leaving.current = mine;
    const { signal } = mine;
    setTrouble(null);
    const format = typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia ? undefined : FORMATS.find((f) => MediaRecorder.isTypeSupported(f.mime));
    if (!format) return stuck("failed");
    setStep("asking");
    let media: MediaStream;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    } catch {
      if (!signal.aborted) stuck("blocked");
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
        else stuck("unclear");
      };
      recorder.current = next;
      next.start();
      setStep("listening");
    } catch (error) {
      console.error(error);
      release();
      stuck("failed");
    }
  }

  return { step, trouble, start, stop: () => recorder.current?.stop(), cancel };
}
