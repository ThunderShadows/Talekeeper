import "server-only";
import { createHash } from "node:crypto";
import { EXTENSIONS } from "./recording";
import { readJson, readStored, writeJson } from "./store";

const API = "https://api.sarvam.ai";
/** Saaras REST takes up to 30 seconds. Anything near that goes to the Batch API. */
const REST_MAX_SECONDS = 28;

export type Problem = "credits" | "setup" | "busy" | "silent" | "failed";
export type TranscriptState =
  | { id: string; status: "working" }
  | { id: string; status: "done"; transcript: string; language: string }
  | { id: string; status: "failed"; problem: Problem };

type Job = { recording: string; sarvamJobId: string };
type Saved = { recording: string; transcript: string; language: string };

export class SarvamError extends Error {
  constructor(readonly status: number, detail: string) {
    super(`Sarvam returned ${status}: ${detail}`);
  }
  get problem(): Problem {
    if (this.status === 402) return "credits";
    if (this.status === 401 || this.status === 403) return "setup";
    return this.status === 429 ? "busy" : "failed";
  }
}

async function sarvam(path: string, init: RequestInit = {}) {
  const response = await fetch(API + path, {
    ...init,
    headers: { ...init.headers, "api-subscription-key": process.env.SARVAM_API_KEY ?? "" },
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new SarvamError(response.status, (await response.text()).slice(0, 300));
  return response.json();
}

const post = (path: string, body: unknown) =>
  sarvam(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const jobFile = (id: string) => `transcripts/${id}/job.json`;
const resultFile = (id: string) => `transcripts/${id}/transcript.json`;

/** Accepts only recordings in our own store, never an outside address. */
export function recordingName(reference: unknown): string | null {
  if (typeof reference !== "string") return null;
  const name = reference.startsWith("local:") ? reference.slice(6) : reference.split("?")[0].split("/").pop() ?? "";
  return /^recording-[A-Za-z0-9-]+\.[a-z0-9]{2,4}$/.test(name) ? `recordings/${name}` : null;
}

async function save(id: string, saved: Saved): Promise<TranscriptState> {
  if (!saved.transcript.trim()) return { id, status: "failed", problem: "silent" };
  await writeJson(resultFile(id), saved);
  return { id, status: "done", transcript: saved.transcript, language: saved.language };
}

/** Starts a transcription. The same recording always gets the same id, so it is not paid for twice. */
export async function startTranscript(recording: string, seconds: number | null, retry: boolean): Promise<TranscriptState | null> {
  const id = createHash("sha256").update(recording).digest("hex").slice(0, 32);
  const earlier = await checkTranscript(id);
  if (earlier && !(retry && earlier.status === "failed")) return earlier;

  const audio = await readStored(recording);
  if (!audio) return null;
  const extension = recording.split(".").pop()!;
  const type = Object.keys(EXTENSIONS).find((key) => EXTENSIONS[key] === extension) ?? "application/octet-stream";

  if (seconds !== null && seconds <= REST_MAX_SECONDS) {
    const form = new FormData();
    form.set("file", new Blob([audio.bytes], { type }), `story.${extension}`);
    form.set("model", "saaras:v4");
    form.set("mode", "transcribe");
    form.set("language_code", "unknown");
    try {
      const reply = await sarvam("/speech-to-text", { method: "POST", body: form });
      return await save(id, { recording, transcript: reply.transcript ?? "", language: reply.language_code ?? "unknown" });
    } catch (error) {
      // A 400 can mean the clip was longer than the phone reported, so let the Batch API try it once.
      if (!(error instanceof SarvamError && error.status === 400)) throw error;
    }
  }

  const file = `story.${extension}`;
  const job = await post("/speech-to-text/job/v1", { job_parameters: { model: "saaras:v4", mode: "transcribe", language_code: "unknown" } });
  const links = await post("/speech-to-text/job/v1/upload-files", { job_id: job.job_id, files: [file] });
  const uploaded = await fetch(links.upload_urls[file].file_url, {
    method: "PUT",
    headers: { "x-ms-blob-type": "BlockBlob", "Content-Type": type },
    body: new Blob([audio.bytes]),
    signal: AbortSignal.timeout(60_000),
  });
  if (!uploaded.ok) throw new SarvamError(uploaded.status, "batch upload failed");
  await sarvam(`/speech-to-text/job/v1/${encodeURIComponent(job.job_id)}/start`, { method: "POST" });
  await writeJson(jobFile(id), { recording, sarvamJobId: job.job_id } satisfies Job);
  return { id, status: "working" };
}

/** Checks a transcription, and saves the result the first time it is ready. */
export async function checkTranscript(id: string): Promise<TranscriptState | null> {
  const saved = await readJson<Saved>(resultFile(id));
  if (saved) return { id, status: "done", transcript: saved.transcript, language: saved.language };
  const job = await readJson<Job>(jobFile(id));
  if (!job) return null;

  const status = await sarvam(`/speech-to-text/job/v1/${encodeURIComponent(job.sarvamJobId)}/status`);
  const state = String(status.job_state).toLowerCase();
  if (state === "failed") return { id, status: "failed", problem: "failed" };
  if (state !== "completed") return { id, status: "working" };

  const output = status.job_details?.[0]?.outputs?.[0]?.file_name;
  if (!output) return { id, status: "failed", problem: "failed" };
  const links = await post("/speech-to-text/job/v1/download-files", { job_id: job.sarvamJobId, files: [output] });
  const file = await fetch(links.download_urls[output].file_url, { signal: AbortSignal.timeout(30_000) });
  if (!file.ok) throw new SarvamError(file.status, "batch download failed");
  const reply = await file.json();
  return save(id, { recording: job.recording, transcript: reply.transcript ?? "", language: reply.language_code ?? "unknown" });
}
