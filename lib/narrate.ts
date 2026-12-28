import "server-only";
import { BlobNotFoundError, head, put } from "@vercel/blob";
import { rename, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { expired } from "./clean-up";
import { LANGUAGES } from "./languages";
import { SarvamError, request, type Problem } from "./sarvam";
import { storageMode } from "./storage-mode";
import { readJson, readStored, updateJson, writeJson } from "./store";
import type { StoryPage } from "./story";
import { checkStorybook, type Draft } from "./storybook";

// Bulbul v4 Flash speaks these 11 languages. On 28 Dec 2026 it refused the other 12, or asked for beta access. Prefer local storytellers where available.
const voices: Record<string, string> = {
  "hi-IN": "roopa_hi_narration", "en-IN": "shubh_en_narration_gentle",
  "ta-IN": "gokul_ta_narration", "te-IN": "kavitha_te_narration",
  "kn-IN": "chaitra_kn_narration", "mr-IN": "rupali_mr_stories",
  "pa-IN": "harpreet_pa_narration", "bn-IN": "roopa_bn_conversational",
  "gu-IN": "pooja_gu_conversational", "ml-IN": "roopa_hi_narration", "od-IN": "roopa_hi_narration",
};

type State =
  | { status: "working"; at: number; completed: number; total: number }
  | { status: "done"; pages: StoryPage[] }
  | { status: "failed"; problem: Problem };

const stateFile = (id: string) => `storybooks/${id}/narration.json`;
const active = new Map<string, Promise<StoryPage>>();
type Job = { state: State; run?: () => Promise<void> };

async function saveLocal(name: string, data: Buffer | string) {
  // The draft already owns this directory. Readers must never see a half-written file.
  const tmp = `.data/${name}.${randomUUID()}`;
  await writeFile(tmp, data);
  await rename(tmp, `.data/${name}`);
}

function saveState(id: string, state: State) {
  const name = stateFile(id);
  return storageMode() === "local" ? saveLocal(name, JSON.stringify(state)) : writeJson(name, state);
}

// Skip optional ID3v2 metadata and require an MPEG Layer III header before caching a response.
function checkMp3(audio: Buffer) {
  let i = 0;
  if (audio.toString("ascii", 0, 3) === "ID3") {
    const size = audio.subarray(6, 10).reduce((n, b) => n * 128 + (b & 127), 0);
    i = 10 + size + (audio[5] & 16 ? 10 : 0);
  }
  if (audio.length - i < 128 || audio[i] !== 0xff || (audio[i + 1] & 0xe6) !== 0xe2 ||
      (audio[i + 1] & 0x18) === 8 || (audio[i + 2] & 12) === 12 || audio[i + 2] >= 240) {
    throw new Error("Invalid narration audio");
  }
}

/** Only call with a saved draft. Content-based names let a retry skip every completed page. */
export async function narratePage(draft: Draft, index: number): Promise<StoryPage> {
  const { id, language, pages } = draft;
  const text = pages[index]?.text;
  if (!/^[a-f0-9]{32}$/.test(id) || !Object.hasOwn(LANGUAGES, language) || !text?.trim() || text.length > 2500) {
    throw new Error("Invalid narration page");
  }
  if (!Object.hasOwn(voices, language)) return { text, audio: "" }; // The reader says that listening is coming soon.
  const body = {
    model: "bulbul:v4-flash", text, language_code: language, speaker: voices[language],
    pace: draft.pace ?? 0.9, output_audio_codec: "mp3", output_audio_bitrate: "64k",
  };
  const file = createHash("sha256").update(JSON.stringify(body)).digest("hex") + ".mp3";
  const name = `storybooks/${id}/${file}`;
  const existing = active.get(name);
  if (existing) return existing;

  async function render() {
    const mode = storageMode();
    const local = `/api/storybooks/${id}/narration?clip=${file}`;
    if (mode === "none") throw new SarvamError(403, "Storage unavailable");
    if (mode === "blob") {
      try {
        return { text, audio: (await head(name)).url };
      } catch (error) {
        if (!(error instanceof BlobNotFoundError)) throw error;
      }
    } else if (await readStored(name)) {
      return { text, audio: local };
    }

    if (!process.env.SARVAM_API_KEY) throw new SarvamError(403, "Missing key");
    // Only the binary HTTP stream supports lower bitrates. Keep one small MP3 per page.
    const response = await request("/text-to-speech/stream", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const audio = Buffer.from(await response.arrayBuffer());
    checkMp3(audio);

    if (mode === "blob") {
      const saved = await put(name, audio, { access: "public", contentType: "audio/mpeg", addRandomSuffix: false });
      return { text, audio: saved.url };
    }
    await saveLocal(name, audio);
    return { text, audio: local };
  }

  const pending = render().finally(() => active.delete(name));
  active.set(name, pending);
  return pending;
}

export async function checkNarration(id: string): Promise<State | null> {
  return currentState(await readJson<State>(stateFile(id)));
}

/**
 * For a phone that is waiting. Storage can say "not found" for a few seconds after narration starts, so a finished
 * book without a readable status counts as "nothing narrated yet". Returns null only if there is no such book.
 */
export async function narrationProgress(id: string): Promise<State | { status: "working"; completed: 0 } | null> {
  const state = await checkNarration(id);
  if (state) return state;
  return (await checkStorybook(id))?.status === "done" ? { status: "working", completed: 0 } : null;
}

function currentState(state: State | null): State | null {
  // The server stops a job after five minutes. Allow a manual resume if it died mid-page.
  if (state?.status === "working" && Date.now() - state.at > 360_000) return { status: "failed", problem: "failed" };
  return state;
}

/** Polling and playback never trigger synthesis. Only explicit retries resume a failed job. */
export async function startNarration(id: string, retry: boolean): Promise<Job | null> {
  const previous = await checkNarration(id);
  if (previous && !(retry && previous.status === "failed")) return { state: previous };
  const book = await checkStorybook(id, true);
  if (book?.status !== "done" || book.draft.id !== id) return null;
  const draft = book.draft;
  if (expired(draft)) return { state: { status: "failed", problem: "expired" } };
  const state = { status: "working", at: Date.now(), completed: 0, total: draft.pages.length } as const;
  // Claim once even when two devices start the same story at the same time.
  const alreadyStarted = new Error("Narration already started");
  try {
    await updateJson<State | null>(stateFile(id), null, (saved) => {
      if (saved && !(retry && currentState(saved)?.status === "failed")) throw alreadyStarted;
      return state;
    });
  } catch (error) {
    if (error !== alreadyStarted) throw error;
    const current = await checkNarration(id);
    return current && { state: current };
  }
  return {
    state,
    async run() {
      try {
        const pages: StoryPage[] = [];
        for (const index of draft.pages.keys()) {
          if (Date.now() - state.at > 210_000) throw new Error("Resume narration in a new request");
          pages.push(await narratePage(draft, index));
          if (pages.length < state.total) await saveState(id, { ...state, completed: pages.length });
        }
        await saveState(id, { status: "done", pages });
      } catch (error) {
        console.error("Narration failed:", id, error);
        const problem = error instanceof SarvamError ? error.problem : "failed";
        await saveState(id, { status: "failed", problem });
      }
    },
  };
}
