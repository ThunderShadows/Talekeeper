import { storageMode } from "@/lib/storage-mode";
import { LimitError, deviceId } from "@/lib/limits";
import { SarvamError } from "@/lib/sarvam";
import { recordingName, startTranscript } from "@/lib/transcribe";

export const maxDuration = 180;

/** Starts writing down a recording. Long ones answer "working" and are checked at /api/transcripts/[id]. */
export async function POST(request: Request) {
  if (storageMode() === "none") return Response.json({ status: "failed", problem: "setup" }, { status: 503 });
  const body = await request.json().catch(() => null);
  const recording = recordingName(body?.recording);
  if (!recording) return Response.json({ status: "failed", problem: "failed" }, { status: 400 });
  const seconds = Number.isFinite(body.seconds) && body.seconds > 0 ? body.seconds : null;
  try {
    const state = await startTranscript(recording, seconds, body.retry === true, await deviceId());
    return state ? Response.json(state) : Response.json({ status: "failed", problem: "failed" }, { status: 404 });
  } catch (error) {
    if (error instanceof LimitError) return Response.json({ status: "failed", problem: error.problem }, { status: 429 });
    console.error("Transcription did not start:", error);
    return Response.json({ status: "failed", problem: error instanceof SarvamError ? error.problem : "failed" }, { status: 502 });
  }
}
