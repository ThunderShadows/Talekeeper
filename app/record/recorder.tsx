"use client";

import { upload } from "@vercel/blob/client";
import { useEffect, useRef, useState } from "react";
import { EXTENSIONS, FORMATS, MAX_BYTES, MAX_SECONDS, baseType, type StorageMode } from "@/lib/recording";

type Step = "ready" | "asking" | "recording" | "review" | "saving" | "saved";
type Message = { hi: string; en: string };

const messages = {
  blocked: { hi: "माइक बंद है। ब्राउज़र की सेटिंग में माइक चालू करें, फिर दोबारा कोशिश करें।", en: "The microphone is off. Allow it in your browser settings, then try again." },
  noMic: { hi: "माइक नहीं मिला। आप नीचे से ऑडियो फ़ाइल चुन सकते हैं।", en: "No microphone found. You can choose an audio file below." },
  micFailed: { hi: "माइक चालू नहीं हुआ। दूसरे ऐप या कॉल बंद करके दोबारा कोशिश करें।", en: "The microphone didn't start. Close other apps or calls, then try again." },
  unsupported: { hi: "इस ब्राउज़र में रिकॉर्डिंग नहीं हो सकती। आप नीचे से ऑडियो फ़ाइल चुन सकते हैं।", en: "This browser can't record. You can choose an audio file below." },
  empty: { hi: "कुछ रिकॉर्ड नहीं हुआ। दोबारा कोशिश करें।", en: "Nothing was recorded. Please try again." },
  wrongFile: { hi: "यह फ़ाइल नहीं चलेगी। कोई ऑडियो फ़ाइल चुनें, जैसे MP3।", en: "That file won't work. Choose an audio file, such as an MP3." },
  tooBig: { hi: "यह फ़ाइल बहुत बड़ी है। 10 MB से छोटी फ़ाइल चुनें।", en: "That file is too big. Choose one under 10 MB." },
  saveFailed: { hi: "कहानी सेव नहीं हुई। इंटरनेट देखकर दोबारा कोशिश करें।", en: "Your story wasn't saved. Check the internet and try again." },
  noStorage: { hi: "अभी कहानी सेव नहीं हो सकती। रिकॉर्डिंग इसी पेज पर सुन सकते हैं।", en: "Stories can't be saved yet. You can listen to your recording on this page." },
} satisfies Record<string, Message>;

function Both({ hi, en }: Message) {
  return (<><span lang="hi">{hi}</span><small>{en}</small></>);
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Recorder({ storage }: { storage: StorageMode }) {
  const [step, setStep] = useState<Step>("ready");
  const [problem, setProblem] = useState<Message | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [clip, setClip] = useState<{ blob: Blob; url: string } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const wakeLock = useRef<WakeLockSentinel | null>(null);
  const mounted = useRef(true);

  const releaseMic = () => {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    void wakeLock.current?.release().catch(() => {});
    wakeLock.current = null;
  };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (recorder.current?.state === "recording") recorder.current.stop();
      releaseMic();
    };
  }, []);

  useEffect(() => () => { if (clip) URL.revokeObjectURL(clip.url); }, [clip]);

  useEffect(() => {
    if (step !== "recording") return;
    const started = Date.now();
    const timer = setInterval(() => {
      const now = Math.floor((Date.now() - started) / 1000);
      setSeconds(now);
      if (now >= MAX_SECONDS && recorder.current?.state === "recording") recorder.current.stop();
    }, 250);
    return () => clearInterval(timer);
  }, [step]);

  // Leaving by accident would lose the story.
  useEffect(() => {
    if (step !== "recording" && step !== "review" && step !== "saving") return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [step]);

  function review(blob: Blob) {
    setClip({ blob, url: URL.createObjectURL(blob) });
    setProblem(null);
    setStep("review");
  }

  async function start() {
    setProblem(null);
    const format = typeof MediaRecorder === "undefined" ? undefined : FORMATS.find((f) => MediaRecorder.isTypeSupported(f.mime));
    if (!format || !navigator.mediaDevices?.getUserMedia) return setProblem(messages.unsupported);
    setStep("asking");
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
      if (!mounted.current) return media.getTracks().forEach((track) => track.stop());
      stream.current = media;
      const chunks: Blob[] = [];
      const next = new MediaRecorder(media, { mimeType: format.mime, audioBitsPerSecond: format.bitrate });
      next.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      next.onstop = () => {
        releaseMic();
        if (!mounted.current) return;
        const blob = new Blob(chunks, { type: baseType(next.mimeType || format.mime) });
        if (blob.size > 0) return review(blob);
        setProblem(messages.empty);
        setStep("ready");
      };
      recorder.current = next;
      next.start(1000);
      setSeconds(0);
      setStep("recording");
      // Keeps the screen on, because a locked phone can stop the recording.
      wakeLock.current = (await navigator.wakeLock?.request("screen").catch(() => null)) ?? null;
      if (next.state !== "recording") releaseMic();
    } catch (error) {
      releaseMic();
      const name = error instanceof DOMException ? error.name : "";
      setProblem(name === "NotAllowedError" ? messages.blocked : name === "NotFoundError" ? messages.noMic : messages.micFailed);
      setStep("ready");
    }
  }

  function chooseFile(file: File | undefined) {
    if (!file) return;
    if (!EXTENSIONS[baseType(file.type)] || file.size === 0) return setProblem(messages.wrongFile);
    if (file.size > MAX_BYTES) return setProblem(messages.tooBig);
    review(file);
  }

  async function save() {
    if (!clip) return;
    if (clip.blob.size > MAX_BYTES) return setProblem(messages.tooBig);
    setProblem(null);
    setStep("saving");
    const type = baseType(clip.blob.type);
    try {
      if (storage === "blob") {
        await upload(`recordings/recording.${EXTENSIONS[type]}`, clip.blob, { access: "public", contentType: type, handleUploadUrl: "/api/recordings/upload" });
      } else {
        const response = await fetch("/api/recordings/local", { method: "POST", headers: { "Content-Type": type }, body: clip.blob });
        if (!response.ok) throw new Error(`Save failed: ${response.status}`);
      }
      setStep("saved");
    } catch (error) {
      console.error(error);
      setProblem(messages.saveFailed);
      setStep("review");
    }
  }

  function startOver() {
    setClip(null);
    setProblem(null);
    setSeconds(0);
    setStep("ready");
  }

  return (
    <div className="recorder">
      {problem && <p className="problem" role="alert"><Both {...problem} /></p>}

      {(step === "ready" || step === "asking") && (
        <>
          <button className="record" onClick={start} disabled={step === "asking"}>
            <span className="dot" aria-hidden="true" />
            {step === "asking" ? <Both hi="माइक की अनुमति दें" en="Allow the microphone" /> : <Both hi="बोलना शुरू करें" en="Start recording" />}
          </button>
          <p className="hint"><Both hi="बटन दबाइए और अपनी भाषा में कहानी सुनाइए। 10 मिनट तक बोल सकते हैं।" en="Press the button and tell your story in your own language, for up to 10 minutes." /></p>
          <label className="button quiet">
            <Both hi="ऑडियो फ़ाइल चुनें" en="Choose an audio file" />
            <input type="file" accept="audio/*" onChange={(event) => { chooseFile(event.target.files?.[0]); event.target.value = ""; }} />
          </label>
        </>
      )}

      {step === "recording" && (
        <>
          <button className="record on" onClick={() => recorder.current?.stop()}>
            <span className="square" aria-hidden="true" />
            <Both hi="रोकें" en="Stop" />
          </button>
          <p className="time" role="timer">{clock(seconds)}</p>
          <p className="hint"><Both hi="हम सुन रहे हैं। कहानी पूरी होने पर बटन दबाइए।" en="Recording. Press the button when your story is finished." /></p>
        </>
      )}

      {(step === "review" || step === "saving") && clip && (
        <>
          <p className="hint"><Both hi="अपनी कहानी सुनकर देखिए।" en="Listen to your story." /></p>
          <audio controls src={clip.url} />
          {storage === "none" ? (
            <p className="problem"><Both {...messages.noStorage} /></p>
          ) : (
            <button className="button" onClick={save} disabled={step === "saving"}>
              {step === "saving" ? <Both hi="सेव हो रही है…" en="Saving…" /> : <Both hi="कहानी सेव करें" en="Save this story" />}
            </button>
          )}
          <button className="button quiet" onClick={startOver} disabled={step === "saving"}><Both hi="दोबारा रिकॉर्ड करें" en="Record again" /></button>
        </>
      )}

      {step === "saved" && (
        <>
          <p className="done" role="status"><Both hi="आपकी कहानी सेव हो गई। धन्यवाद!" en="Your story is saved. Thank you!" /></p>
          <button className="button" onClick={startOver}><Both hi="एक और कहानी सुनाइए" en="Tell another story" /></button>
        </>
      )}
    </div>
  );
}
