"use client";

import { uploadPresigned } from "@vercel/blob/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { EXTENSIONS, FORMATS, MAX_BYTES, MAX_SECONDS, baseType, type StorageMode } from "@/lib/recording";
import type { StoryPage } from "@/lib/story";
import { Icon } from "../ui-icon";
import { AskGrandparent } from "../ask-grandparent";
import { ShareStory } from "../share-story";
import { LIMITS, PROBLEMS, R } from "@/lib/record-words";
import { type Words, bookWishes, isSetupLanguage, loadSetup, madeFor, parseSetup } from "@/lib/setup";
import { toldBy as toldByWords } from "@/lib/words";
import { setLanguage, useLanguage } from "../use-language";
import { useKeepStory } from "./keep-story";
import { Prompt, VoiceRibbon, Workshop } from "./workshop";
import styles from "./workshop.module.css";
import { Review, type Book } from "./review";

type Step = "ready" | "asking" | "recording" | "review" | "saving" | "writing" | "making" | "narrating" | "stuck" | "check" | "done";
type Reply = { id?: string; status: "working" | "done" | "failed"; draft?: { title: string; language: string; length?: string; style?: string; pace?: number }; pages?: StoryPage[]; problem?: "credits" | "setup" | "busy" | "silent" | "short" | "day-limit" | "device-limit" | "expired" | "failed" };
type Limit = "day-limit" | "device-limit";

/** How long a chosen file lasts, or null if the browser can't tell. */
function fileSeconds(url: string) {
  return new Promise<number | null>((resolve) => {
    const audio = new Audio();
    const finish = (value: number | null) => { clearTimeout(timer); resolve(value); };
    const timer = setTimeout(() => finish(null), 5000);
    audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) ? audio.duration : null);
    audio.onerror = () => finish(null);
    audio.preload = "metadata";
    audio.src = url;
  });
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Recorder({ storage, limit, sampleId, invited, lang }: { storage: StorageMode; limit: Limit | null; sampleId?: string; invited: boolean; lang?: string | string[] }) {
  const router = useRouter();
  const { t } = useLanguage();
  // Only when the link opens. After that, the language button decides.
  useEffect(() => { if (invited && isSetupLanguage(lang)) setLanguage(lang); }, []);
  const [reached, setReached] = useState<Limit | null>(null);
  const [step, setStep] = useState<Step>("ready");
  const [problem, setProblem] = useState<Words | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [clip, setClip] = useState<{ blob: Blob; url: string; recorded: boolean } | null>(null);
  const [saved, setSaved] = useState<{ recording: string; seconds: number | null } | null>(null);
  const [toldBy, setToldBy] = useState("");
  const [story, setStory] = useState<Book | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const micRequest = useRef(0);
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

  useKeepStory(!["ready", "asking", "done"].includes(step), t(R.leave));

  function review(blob: Blob, recorded: boolean) {
    setClip({ blob, url: URL.createObjectURL(blob), recorded });
    setProblem(null);
    setStep("review");
  }

  async function start() {
    setProblem(null);
    const format = typeof MediaRecorder === "undefined" ? undefined : FORMATS.find((f) => MediaRecorder.isTypeSupported(f.mime));
    if (!format || !navigator.mediaDevices?.getUserMedia) return setProblem(PROBLEMS.unsupported);
    const request = ++micRequest.current;
    setStep("asking");
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
      if (!mounted.current || request !== micRequest.current) return media.getTracks().forEach((track) => track.stop());
      stream.current = media;
      const chunks: Blob[] = [];
      const next = new MediaRecorder(media, { mimeType: format.mime, audioBitsPerSecond: format.bitrate });
      next.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      next.onstop = () => {
        releaseMic();
        if (!mounted.current) return;
        const blob = new Blob(chunks, { type: baseType(next.mimeType || format.mime) });
        if (blob.size > 0) return review(blob, true);
        setProblem(PROBLEMS.empty);
        setStep("ready");
      };
      recorder.current = next;
      next.start(1000);
      setSeconds(0);
      setStep("recording");
      // Keeps the screen on, because a locked phone can stop the recording.
      const lock = await navigator.wakeLock?.request("screen").catch(() => null);
      if (next.state === "recording") wakeLock.current = lock ?? null;
      else await lock?.release().catch(() => {});
    } catch (error) {
      if (!mounted.current || request !== micRequest.current) return;
      releaseMic();
      const name = error instanceof DOMException ? error.name : "";
      setProblem(name === "NotAllowedError" ? PROBLEMS.blocked : name === "NotFoundError" ? PROBLEMS.noMic : PROBLEMS.micFailed);
      setStep("ready");
    }
  }

  function cancelPendingMic() {
    // Permission can arrive while the file picker is open, even if the user cancels it.
    if (step !== "asking") return;
    micRequest.current++;
    setStep("ready");
  }

  function chooseFile(file: File | undefined) {
    if (!file) return;
    cancelPendingMic();
    if (!EXTENSIONS[baseType(file.type)] || file.size === 0) return setProblem(PROBLEMS.wrongFile);
    if (file.size > MAX_BYTES) return setProblem(PROBLEMS.tooBig);
    review(file, false);
  }

  async function save() {
    if (!clip) return;
    if (clip.blob.size > MAX_BYTES) return setProblem(PROBLEMS.tooBig);
    setProblem(null);
    setStep("saving");
    const type = baseType(clip.blob.type);
    try {
      let recording: string;
      if (storage === "blob") {
        const result = await uploadPresigned(`recordings/recording.${EXTENSIONS[type]}`, clip.blob, { access: "public", contentType: type, handleUploadUrl: "/api/recordings/upload" });
        recording = result.url;
      } else {
        const response = await fetch("/api/recordings/local", { method: "POST", headers: { "Content-Type": type }, body: clip.blob });
        if (!response.ok) throw new Error(`Save failed: ${response.status}`);
        recording = (await response.json()).url;
      }
      const next = { recording, seconds: clip.recorded ? seconds + 1 : await fileSeconds(clip.url) };
      setSaved(next);
      void write(next, false);
    } catch (error) {
      console.error(error);
      // A refused upload doesn't say why. The day's limit may have been reached while they were recording.
      const now = await fetch("/api/recordings/upload", { cache: "no-store" }).then((reply) => reply.json() as Promise<{ limit?: Limit | null }>).catch(() => null);
      if (now?.limit) return setReached(now.limit);
      setProblem(PROBLEMS.saveFailed);
      setStep("review");
    }
  }

  /** Starts a slow job on the server, then checks on it until it is finished. */
  async function runJob(url: string, body: object, checkUrl = (id?: string) => `${url}/${id}`): Promise<Reply> {
    let reply = (await (await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json()) as Reply;
    let missed = 0;
    const giveUp = Date.now() + 10 * 60 * 1000;
    while (reply.status === "working" && mounted.current && Date.now() < giveUp) {
      await new Promise((resolve) => setTimeout(resolve, 4000));
      try {
        reply = (await (await fetch(checkUrl(reply.id), { cache: "no-store" })).json()) as Reply;
        missed = 0;
      } catch (error) {
        // One lost check on a weak connection shouldn't end the wait.
        if (++missed >= 5) throw error;
      }
    }
    return reply;
  }

  /** Writes down the recording, turns it into a storybook, then reads it aloud. Finished steps are saved on the server and reused. */
  async function write(from: { recording: string; seconds: number | null }, retry: boolean) {
    let failed: Words = PROBLEMS.writeFailed;
    setProblem(null);
    setStep("writing");
    try {
      let reply = await runJob("/api/transcripts", { ...from, retry });
      if (!mounted.current) return;
      if (reply.status === "done") {
        setStep("making");
        failed = PROBLEMS.makeFailed;
        reply = await runJob("/api/storybooks", { id: reply.id, retry, wishes: bookWishes(parseSetup(loadSetup())) });
        if (!mounted.current) return;
        if (reply.status === "done" && reply.draft) {
          const { id, draft } = reply;
          setStep("narrating");
          failed = PROBLEMS.narrateFailed;
          const narration = `/api/storybooks/${id}/narration`;
          reply = await runJob(retry ? `${narration}?retry=true` : narration, {}, () => narration);
          if (!mounted.current) return;
          if (id && reply.status === "done" && reply.pages) {
            setStory({ id, title: draft.title, language: draft.language, pages: reply.pages, made: madeFor(draft) });
            return setStep("check");
          }
        }
      }
      const why = reply.problem;
      if (why === "day-limit" || why === "device-limit") return setReached(why);
      setProblem(why === "silent" ? PROBLEMS.silent : why === "short" ? PROBLEMS.short : why === "expired" ? PROBLEMS.expired : why === "busy" ? PROBLEMS.busy : why === "credits" || why === "setup" ? PROBLEMS.paused : reply.status === "working" ? PROBLEMS.slow : failed);
    } catch (error) {
      console.error(error);
      if (!mounted.current) return;
      setProblem(navigator.onLine ? failed : PROBLEMS.offline);
    }
    setStep("stuck");
  }

  function startOver() {
    setSaved(null);
    setStory(null);
    setClip(null);
    setProblem(null);
    setSeconds(0);
    setStep("ready");
    router.refresh(); // Checks the daily limit again before the next story.
  }

  const upload = (
    <label className="button quiet">
      {t(R.upload)}
      <input type="file" accept="audio/*" onClick={cancelPendingMic}
        onChange={(event) => { chooseFile(event.target.files?.[0]); event.target.value = ""; }} />
    </label>
  );
  const sample = sampleId && (
    <Link className="button quiet" href={`/read/${sampleId}`}>
      {t(R.sample)}
    </Link>
  );
  const share = story && <ShareStory main={invited} story={{ id: story.id, title: story.title, language: story.language, teller: { name: toldBy }, sample: false }} />;
  const full = reached ?? (step === "ready" ? limit : null);
  if (full) {
    return (
      <div className="recorder">
        <p className="done" role="status">{t(LIMITS[full])}</p>
        <p className="hint">{t(R.until)}</p>
        <Link className="button" href="/">{t(R.readStories)}</Link>
        {sample}
      </div>
    );
  }

  return (
    <div className="recorder">
      {problem && <p className="problem" role="alert">{t(problem)}</p>}

      {(step === "ready" || step === "asking") && (
        <>
          {problem && upload}
          {problem && sample}
          <p className="hint">{t(invited ? R.invited : R.steps)}</p>
          <button className="record" onClick={start} disabled={step === "asking"}>
            <Icon name="mic" size={46} />
            {step === "asking" ? t(R.allowMic) : t(R.start)}
          </button>
          <p className="hint">{t(R.how)}</p>
          {!invited && !problem && upload}
          {!invited && <AskGrandparent />}
          {!problem && sample}
        </>
      )}

      {step === "recording" && (
        <>
          <button className={`record on ${styles.orb}`} onClick={() => recorder.current?.stop()}>
            <span className="square" aria-hidden="true" />
            {t(R.stop)}
            <VoiceRibbon stream={stream} />
          </button>
          <p className="time" role="timer">{clock(seconds)}</p>
          <Prompt seconds={seconds} />
          <p className="hint">{t(R.recording)}</p>
        </>
      )}

      {(step === "review" || step === "saving") && clip && (
        <>
          <p className="hint">{clip.recorded && <span className={styles.stamp} aria-hidden="true">✓</span>}{t(R.listenBack)}</p>
          <audio controls src={clip.url} />
          {storage === "none" ? (
            <p className="problem">{t(PROBLEMS.noStorage)}</p>
          ) : (
            <button className="button" onClick={save} disabled={step === "saving"}>
              {step === "saving" ? t(R.sending) : t(R.make)}
            </button>
          )}
          <button className="button quiet" onClick={startOver} disabled={step === "saving"}>{t(R.recordAgain)}</button>
        </>
      )}

      {(step === "writing" || step === "making" || step === "narrating") && (
        <div className={`working ${styles.workshop}`} role="status">
          <p className="done">{step === "writing" ? t(R.writing) : step === "making" ? t(R.making) : t(R.narrating)}</p>
          <p className="count">{["writing", "making", "narrating"].indexOf(step) + 1} / 3</p>
          <Workshop step={step} />
          <p className="hint">{t(R.wait)}</p>
        </div>
      )}

      {step === "stuck" && (
        <>
          {saved && problem !== PROBLEMS.silent && problem !== PROBLEMS.short && problem !== PROBLEMS.expired && <button className="button" onClick={() => void write(saved, true)}>{t(R.tryAgain)}</button>}
          <button className="button quiet" onClick={startOver}>{t(R.recordAgain)}</button>
        </>
      )}

      {step === "check" && story && <Review book={story} onSaved={(teller) => { setToldBy(teller); setStep("done"); }} onDiscarded={startOver} />}

      {step === "done" && story && (
        <>
          <p className="done" role="status">{t(R.saved)}</p>
          <p className="hint">{t(toldByWords(toldBy))}</p>
          {invited && share}
          {/* Not a Link: on Vercel, switching to a page that was never built yet left the screen blank. */}
          <a className={invited ? "button quiet" : "button"} href={`/read/${story.id}`}>{t(R.read)}</a>
          {!invited && share}
          <button className="button quiet" onClick={startOver}>{t(R.another)}</button>
        </>
      )}
    </div>
  );
}
