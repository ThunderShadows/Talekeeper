"use client";

import { uploadPresigned } from "@vercel/blob/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { EXTENSIONS, FORMATS, MAX_BYTES, MAX_SECONDS, baseType, type StorageMode } from "@/lib/recording";
import type { StoryPage } from "@/lib/story";
import { Icon } from "../ui-icon";
import { ShareStory } from "../share-story";
import { bookWishes, loadSetup, madeFor, parseSetup } from "@/lib/setup";
import { Review, type Book } from "./review";

type Step = "ready" | "asking" | "recording" | "review" | "saving" | "writing" | "making" | "narrating" | "stuck" | "check" | "done";
type Reply = { id?: string; status: "working" | "done" | "failed"; draft?: { title: string; language: string; length?: string; style?: string; pace?: number }; pages?: StoryPage[]; problem?: "credits" | "setup" | "busy" | "silent" | "short" | "day-limit" | "device-limit" | "expired" | "failed" };
type Limit = "day-limit" | "device-limit";
type Message = { hi: string; en: string };

const messages = {
  blocked: { hi: "माइक बंद है। ब्राउज़र की सेटिंग में माइक चालू करें, फिर दोबारा कोशिश करें।", en: "The microphone is off. Allow it in your browser settings, then try again." },
  noMic: { hi: "माइक नहीं मिला। आप नीचे से रिकॉर्डिंग अपलोड कर सकते हैं।", en: "No microphone found. You can upload a recording below." },
  micFailed: { hi: "माइक चालू नहीं हुआ। दूसरे ऐप या कॉल बंद करके दोबारा कोशिश करें।", en: "The microphone didn't start. Close other apps or calls, then try again." },
  unsupported: { hi: "इस ब्राउज़र में रिकॉर्डिंग नहीं हो सकती। आप नीचे से रिकॉर्डिंग अपलोड कर सकते हैं।", en: "This browser can't record. You can upload a recording below." },
  empty: { hi: "कुछ रिकॉर्ड नहीं हुआ। दोबारा कोशिश करें।", en: "Nothing was recorded. Please try again." },
  wrongFile: { hi: "यह फ़ाइल नहीं चलेगी। कोई ऑडियो फ़ाइल चुनें, जैसे MP3।", en: "That file won't work. Choose an audio file, such as an MP3." },
  tooBig: { hi: "यह फ़ाइल बहुत बड़ी है। 10 MB से छोटी फ़ाइल चुनें।", en: "That file is too big. Choose one under 10 MB." },
  saveFailed: { hi: "रिकॉर्डिंग नहीं पहुँची। इंटरनेट देखकर दोबारा कोशिश करें।", en: "Your recording wasn't sent. Check the internet and try again." },
  noStorage: { hi: "अभी कहानी सेव नहीं हो सकती। रिकॉर्डिंग इसी पेज पर सुन सकते हैं।", en: "Stories can't be saved yet. You can listen to your recording on this page." },
  silent: { hi: "आवाज़ साफ़ सुनाई नहीं दी। दोबारा रिकॉर्ड करें।", en: "We couldn't hear any words. Please record again." },
  short: { hi: "यह कहानी बहुत छोटी है। थोड़ी लंबी कहानी सुनाइए।", en: "That was too short to make a book. Please tell a longer story." },
  busy: { hi: "अभी बहुत लोग इस्तेमाल कर रहे हैं। एक मिनट बाद कोशिश करें।", en: "It's busy right now. Please try again in a minute." },
  paused: { hi: "अभी नई किताबें नहीं बन सकतीं। आपकी कहानी सेव है। थोड़ी देर बाद कोशिश करें।", en: "We can't make new books right now. Your story is saved. Please try again later." },
  offline: { hi: "इंटरनेट नहीं चल रहा। आपकी कहानी सेव है। इंटरनेट आने पर फिर कोशिश करें।", en: "There's no internet. Your story is saved. Try again when you're back online." },
  slow: { hi: "इसमें ज़्यादा समय लग रहा है। आपकी कहानी सेव है। थोड़ी देर बाद फिर कोशिश करें।", en: "This is taking longer than usual. Your story is saved. Please try again in a little while." },
  expired: { hi: "यह किताब एक दिन से ज़्यादा पुरानी है, इसलिए अब सेव नहीं हो सकती। कृपया कहानी फिर से सुनाइए।", en: "This book is more than a day old, so it can't be saved any more. Please tell the story again." },
  makeFailed: { hi: "कहानी की किताब नहीं बन सकी। आपकी कहानी सेव है, दोबारा कोशिश करें।", en: "We couldn't make your storybook. Your story is saved, so please try again." },
  narrateFailed: { hi: "किताब की आवाज़ नहीं बन सकी। आपकी कहानी सेव है, दोबारा कोशिश करें।", en: "We couldn't add the narration. Your story is saved, so please try again." },
  writeFailed: { hi: "कहानी लिखी नहीं जा सकी। आपकी रिकॉर्डिंग सेव है, दोबारा कोशिश करें।", en: "We couldn't write down your story. Your recording is saved, so please try again." },
} satisfies Record<string, Message>;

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

const limits: Record<Limit, Message> = {
  "device-limit": { hi: "आज आपने 5 कहानियाँ सुना दीं, बहुत बढ़िया! अगली कहानी कल सुनाइए।", en: "You've told 5 stories today. Wonderful! Please come back tomorrow for the next one." },
  "day-limit": { hi: "आज की सभी नई कहानियाँ पूरी हो गईं। कृपया कल फिर आइए।", en: "We've made all of today's new stories. Please come back tomorrow." },
};

function Both({ hi, en }: Message) {
  return (<><span lang="hi">{hi}</span><small>{en}</small></>);
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Recorder({ storage, limit, sampleId }: { storage: StorageMode; limit: Limit | null; sampleId?: string }) {
  const router = useRouter();
  const [reached, setReached] = useState<Limit | null>(null);
  const [step, setStep] = useState<Step>("ready");
  const [problem, setProblem] = useState<Message | null>(null);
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

  // Leaving by accident would lose the story.
  useEffect(() => {
    if (step !== "recording" && step !== "review" && step !== "saving" && step !== "check") return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [step]);

  function review(blob: Blob, recorded: boolean) {
    setClip({ blob, url: URL.createObjectURL(blob), recorded });
    setProblem(null);
    setStep("review");
  }

  async function start() {
    setProblem(null);
    const format = typeof MediaRecorder === "undefined" ? undefined : FORMATS.find((f) => MediaRecorder.isTypeSupported(f.mime));
    if (!format || !navigator.mediaDevices?.getUserMedia) return setProblem(messages.unsupported);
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
        setProblem(messages.empty);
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
      setProblem(name === "NotAllowedError" ? messages.blocked : name === "NotFoundError" ? messages.noMic : messages.micFailed);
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
    if (!EXTENSIONS[baseType(file.type)] || file.size === 0) return setProblem(messages.wrongFile);
    if (file.size > MAX_BYTES) return setProblem(messages.tooBig);
    review(file, false);
  }

  async function save() {
    if (!clip) return;
    if (clip.blob.size > MAX_BYTES) return setProblem(messages.tooBig);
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
      setProblem(messages.saveFailed);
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
    let failed: Message = messages.writeFailed;
    setProblem(null);
    setStep("writing");
    try {
      let reply = await runJob("/api/transcripts", { ...from, retry });
      if (!mounted.current) return;
      if (reply.status === "done") {
        setStep("making");
        failed = messages.makeFailed;
        reply = await runJob("/api/storybooks", { id: reply.id, retry, wishes: bookWishes(parseSetup(loadSetup())) });
        if (!mounted.current) return;
        if (reply.status === "done" && reply.draft) {
          const { id, draft } = reply;
          setStep("narrating");
          failed = messages.narrateFailed;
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
      setProblem(why === "silent" ? messages.silent : why === "short" ? messages.short : why === "expired" ? messages.expired : why === "busy" ? messages.busy : why === "credits" || why === "setup" ? messages.paused : reply.status === "working" ? messages.slow : failed);
    } catch (error) {
      console.error(error);
      if (!mounted.current) return;
      setProblem(navigator.onLine ? failed : messages.offline);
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
      <Both hi="या रिकॉर्डिंग अपलोड करें" en="Or upload a recording" />
      <input type="file" accept="audio/*" onClick={cancelPendingMic}
        onChange={(event) => { chooseFile(event.target.files?.[0]); event.target.value = ""; }} />
    </label>
  );
  const sample = sampleId && (
    <Link className="button quiet" href={`/read/${sampleId}`}>
      <Both hi="Sarvam से बनी नमूना किताब खोलें" en="Open a sample book generated with Sarvam" />
    </Link>
  );
  const full = reached ?? (step === "ready" ? limit : null);
  if (full) {
    return (
      <div className="recorder">
        <p className="done" role="status"><Both {...limits[full]} /></p>
        <p className="hint"><Both hi="तब तक कहानियाँ पढ़िए और सुनिए।" en="Until then, you can read and listen to stories." /></p>
        <Link className="button" href="/"><Both hi="कहानियाँ पढ़िए" en="Read stories" /></Link>
        {sample}
      </div>
    );
  }

  return (
    <div className="recorder">
      {problem && <p className="problem" role="alert"><Both {...problem} /></p>}

      {(step === "ready" || step === "asking") && (
        <>
          {problem && upload}
          {problem && sample}
          <p className="hint"><Both hi="रिकॉर्ड करें → हम किताब बनाएँगे → किताब आपकी शेल्फ़ पर" en="Record → we make the book → it's on your shelf" /></p>
          <button className="record" onClick={start} disabled={step === "asking"}>
            <Icon name="mic" size={46} />
            {step === "asking" ? <Both hi="माइक की अनुमति दें" en="Allow the microphone" /> : <Both hi="बोलना शुरू करें" en="Start recording" />}
          </button>
          <p className="hint"><Both hi="बटन दबाइए और अपनी भाषा में कहानी सुनाइए। 10 मिनट तक बोल सकते हैं।" en="Press the button and tell your story in your own language, for up to 10 minutes." /></p>
          {!problem && upload}
          {!problem && sample}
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
              {step === "saving" ? <Both hi="भेजी जा रही है…" en="Sending…" /> : <Both hi="किताब बनाएँ" en="Make the book" />}
            </button>
          )}
          <button className="button quiet" onClick={startOver} disabled={step === "saving"}><Both hi="दोबारा रिकॉर्ड करें" en="Record again" /></button>
        </>
      )}

      {(step === "writing" || step === "making" || step === "narrating") && (
        <div className="working" role="status">
          <span className="pulse" aria-hidden="true" />
          <p className="done">{step === "writing" ? <Both hi="आपकी कहानी लिखी जा रही है…" en="Writing down your story…" /> : step === "making" ? <Both hi="कहानी की किताब बन रही है…" en="Making your storybook…" /> : <Both hi="किताब की आवाज़ बन रही है…" en="Adding the narration…" />}</p>
          <p className="count">{["writing", "making", "narrating"].indexOf(step) + 1} / 3</p>
          <p className="hint"><Both hi="लंबी कहानी में कुछ मिनट लग सकते हैं। यह पेज खुला रखें।" en="A long story can take a few minutes. Please keep this page open." /></p>
        </div>
      )}

      {step === "stuck" && (
        <>
          {saved && problem !== messages.silent && problem !== messages.short && problem !== messages.expired && <button className="button" onClick={() => void write(saved, true)}><Both hi="फिर से कोशिश करें" en="Try again" /></button>}
          <button className="button quiet" onClick={startOver}><Both hi="दोबारा रिकॉर्ड करें" en="Record again" /></button>
        </>
      )}

      {step === "check" && story && <Review book={story} onSaved={(teller) => { setToldBy(teller); setStep("done"); }} onDiscarded={startOver} />}

      {step === "done" && story && (
        <>
          <p className="done" role="status"><Both hi="किताब सेव हो गई। धन्यवाद!" en="Your book is saved. Thank you!" /></p>
          <p className="hint"><Both hi={`${toldBy} की कहानी`} en={`Told by ${toldBy}`} /></p>
          {/* Not a Link: on Vercel, switching to a page that was never built yet left the screen blank. */}
          <a className="button" href={`/read/${story.id}`}><Both hi="किताब पढ़िए और सुनिए" en="Read and listen" /></a>
          <ShareStory story={{ id: story.id, title: story.title, teller: { name: toldBy }, sample: false }} />
          <button className="button quiet" onClick={startOver}><Both hi="एक और कहानी सुनाइए" en="Tell another story" /></button>
        </>
      )}
    </div>
  );
}
