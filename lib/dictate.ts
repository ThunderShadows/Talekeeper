import "server-only";
import { EXTENSIONS } from "./recording";
import { sarvam } from "./sarvam";

/** Turns a child's short spoken answer into text with Sarvam Dictate. The clip is never saved by us. */
export async function dictate(clip: Blob, type: string, language: string): Promise<string> {
  const form = new FormData();
  form.set("file", new Blob([clip], { type }), `answer.${EXTENSIONS[type]}`);
  form.set("model", "dictate-v1-2026-11-05");
  form.set("mode", "transcribe");
  form.set("language_code", language === "od-IN" ? "or-IN" : language); // Dictate has its own code for Odia.
  const reply = await sarvam("/v2/dictate", { method: "POST", body: form }, 20_000);
  if (typeof reply.text !== "string") throw new Error("Dictate returned no text");
  return reply.text;
}
