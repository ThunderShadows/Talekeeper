import { countAnswer, dictate } from "@/lib/dictate";
import { deviceId } from "@/lib/limits";
import { EXTENSIONS, MAX_ANSWER_BYTES, baseType } from "@/lib/recording";
import { SarvamError } from "@/lib/sarvam";
import { findStory } from "@/lib/saved";
import { spokenOption } from "@/lib/spoken";

export const maxDuration = 60;

const failed = (problem: string, status: number) => Response.json({ problem }, { status });

/** Hears a spoken answer to one quiz question and says which option it was. `option` is null if it wasn't clear. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const type = baseType(request.headers.get("content-type") ?? "");
  if (!EXTENSIONS[type]) return failed("failed", 415);
  if (Number(request.headers.get("content-length")) > MAX_ANSWER_BYTES) return failed("failed", 413);
  try {
    const story = await findStory((await params).id);
    const question = story?.quiz[Number(new URL(request.url).searchParams.get("question") ?? NaN)];
    if (!story || !question) return failed("failed", 404);
    const clip = await request.blob();
    if (clip.size === 0 || clip.size > MAX_ANSWER_BYTES) return failed("failed", clip.size ? 413 : 400);
    if (!countAnswer(await deviceId())) return failed("limit", 429);
    const heard = await dictate(clip, type, story.language);
    return Response.json({ heard, option: spokenOption(heard, question) });
  } catch (error) {
    // Sarvam's reply could hold a child's words, so only the kind of error is logged.
    const problem = error instanceof SarvamError ? error.problem : "failed";
    console.error("Spoken answer not checked:", error instanceof SarvamError ? error.status : (error as Error)?.name, problem);
    return failed(problem, 502);
  }
}
