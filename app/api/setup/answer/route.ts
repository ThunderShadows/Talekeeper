import { hearSetup } from "@/lib/hear-setup";
import { countSetupAnswer } from "@/lib/limits";
import { EXTENSIONS, MAX_ANSWER_BYTES, baseType } from "@/lib/recording";
import { SarvamError } from "@/lib/sarvam";
import { storageMode } from "@/lib/storage-mode";

export const maxDuration = 60;

const failed = (problem: string, status: number) => Response.json({ problem }, { status });

/** Hears one spoken setup answer and returns the matching tiles, for the parent to confirm. Nothing is saved but a daily count. */
export async function POST(request: Request) {
  const type = baseType(request.headers.get("content-type") ?? "");
  if (!EXTENSIONS[type]) return failed("failed", 415);
  if (Number(request.headers.get("content-length")) > MAX_ANSWER_BYTES) return failed("failed", 413);
  if (storageMode() === "none") return failed("setup", 503);
  try {
    const clip = await request.blob();
    if (clip.size === 0 || clip.size > MAX_ANSWER_BYTES) return failed("failed", clip.size ? 413 : 400);
    if (!(await countSetupAnswer())) return failed("limit", 429);
    return Response.json(await hearSetup(clip, type));
  } catch (error) {
    // A reply could hold a parent's words, so only the kind of error is logged.
    const problem = error instanceof SarvamError ? error.problem : "failed";
    console.error("Setup answer not understood:", error instanceof SarvamError ? error.status : (error as Error)?.name, problem);
    return failed(problem, 502);
  }
}
