import { storageMode } from "@/lib/storage-mode";
import { SarvamError } from "@/lib/sarvam";
import { checkTranscript } from "@/lib/transcribe";

export const maxDuration = 60;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (storageMode() === "none" || !/^[a-f0-9]{32}$/.test(id)) return new Response(null, { status: 404 });
  try {
    const state = await checkTranscript(id);
    return state ? Response.json(state) : new Response(null, { status: 404 });
  } catch (error) {
    console.error("Transcription check failed:", error);
    return Response.json({ id, status: "failed", problem: error instanceof SarvamError ? error.problem : "failed" }, { status: 502 });
  }
}
