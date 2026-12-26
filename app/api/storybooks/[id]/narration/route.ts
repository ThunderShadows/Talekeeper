import { after } from "next/server";
import { narrationProgress, startNarration } from "@/lib/narrate";
import { storageMode } from "@/lib/storage-mode";
import { readStored } from "@/lib/store";

export const maxDuration = 300;
type Context = { params: Promise<{ id: string }> };

const missing = () => new Response(null, { status: 404 });
const failed = () => Response.json({ status: "failed", problem: "failed" }, { status: 502 });

/** Only saved story IDs are accepted. The phone cannot submit arbitrary text to Bulbul. */
export async function POST(request: Request, { params }: Context) {
  const { id } = await params;
  if (!/^[a-f0-9]{32}$/.test(id)) return missing();
  if (storageMode() === "none") return Response.json({ status: "failed", problem: "setup" }, { status: 503 });
  try {
    const started = await startNarration(id, new URL(request.url).searchParams.get("retry") === "true");
    if (!started) {
      console.warn("Narration did not start, no finished book:", id);
      return missing();
    }
    if (started.run) after(started.run);
    return Response.json(started.state);
  } catch (error) {
    console.error("Narration did not start:", id, error);
    return failed();
  }
}

// In production Blob serves MP3s directly. Local playback must also support mobile seeking.
function play(bytes: Buffer<ArrayBuffer>, range: string | null) {
  const headers = new Headers({ "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=86400" });
  const match = range?.match(/^bytes=(\d*)-(\d*)$/);
  if (!match || (!match[1] && !match[2])) return new Response(bytes, { headers });
  const size = bytes.length;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  return new Response(bytes.subarray(start, end + 1), { status: 206, headers });
}

export async function GET(request: Request, { params }: Context) {
  const { id } = await params;
  if (!/^[a-f0-9]{32}$/.test(id) || storageMode() === "none") return missing();
  const clip = new URL(request.url).searchParams.get("clip");
  try {
    if (clip !== null) {
      if (storageMode() !== "local" || !/^[a-f0-9]{64}\.mp3$/.test(clip)) return missing();
      const audio = await readStored(`storybooks/${id}/${clip}`);
      return audio ? play(audio.bytes, request.headers.get("range")) : missing();
    }
    const state = await narrationProgress(id);
    return state ? Response.json(state, { headers: { "Cache-Control": "no-store" } }) : missing();
  } catch {
    return failed();
  }
}
