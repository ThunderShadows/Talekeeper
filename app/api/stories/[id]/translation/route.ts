import { after } from "next/server";
import { storageMode } from "@/lib/storage-mode";
import { checkTranslation, startTranslation } from "@/lib/translate";

export const maxDuration = 300;
type Context = { params: Promise<{ id: string }> };

const failed = (problem: string, status: number) => Response.json({ status: "failed", problem }, { status });
const language = (request: Request) => new URL(request.url).searchParams.get("language") ?? "";

/** Starts translating a saved or sample story. The phone sends only the story and the language, never text. */
export async function POST(request: Request, { params }: Context) {
  if (storageMode() === "none") return failed("setup", 503);
  try {
    const retry = new URL(request.url).searchParams.get("retry") === "true";
    const started = await startTranslation((await params).id, language(request), retry);
    if (!started) return failed("failed", 404);
    if (started.run) after(started.run);
    return Response.json(started.reply);
  } catch (error) {
    console.error("Translation did not start:", error);
    return failed("failed", 502);
  }
}

export async function GET(request: Request, { params }: Context) {
  if (storageMode() === "none") return failed("setup", 503);
  try {
    const reply = await checkTranslation((await params).id, language(request));
    return reply ? Response.json(reply, { headers: { "Cache-Control": "no-store" } }) : failed("failed", 404);
  } catch (error) {
    console.error("Translation not checked:", error);
    return failed("failed", 502);
  }
}
