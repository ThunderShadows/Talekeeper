import { after } from "next/server";
import { LimitError, deviceId } from "@/lib/limits";
import { startStorybook } from "@/lib/storybook";
import { storageMode } from "@/lib/storage-mode";

export const maxDuration = 300;

/** Starts turning a transcript into a storybook and answers straight away. */
export async function POST(request: Request) {
  if (storageMode() === "none") return Response.json({ status: "failed", problem: "setup" }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (typeof body?.id !== "string" || !/^[a-f0-9]{32}$/.test(body.id)) return Response.json({ status: "failed", problem: "failed" }, { status: 400 });
  try {
    const started = await startStorybook(body.id, body.retry === true, await deviceId(), body.wishes);
    if (!started) return Response.json({ status: "failed", problem: "failed" }, { status: 404 });
    if (started.run) after(started.run);
    return Response.json(started.state);
  } catch (error) {
    if (error instanceof LimitError) return Response.json({ status: "failed", problem: error.problem }, { status: 429 });
    console.error("Storybook did not start:", error);
    return Response.json({ status: "failed", problem: "failed" }, { status: 502 });
  }
}
