import "server-only";
import { EXTENSIONS } from "./recording";
import { SarvamError, errorKind, sarvam } from "./sarvam";

/** Turns a child's short spoken answer into text with Saaras, in any of the 23 languages. The clip is never saved by us. */
export async function hearAnswer(clip: Blob, type: string, language: string): Promise<string> {
  const form = new FormData();
  form.set("file", new Blob([clip], { type }), `answer.${EXTENSIONS[type]}`);
  form.set("model", "saaras:v4");
  form.set("mode", "transcribe");
  form.set("language_code", language);
  try {
    const { transcript } = await sarvam("/speech-to-text", { method: "POST", body: form }, 20_000);
    if (typeof transcript !== "string") throw new Error("Saaras returned no words");
    return transcript;
  } catch (error) {
    // Out of credits, a bad key or too many requests would stop Dictate too.
    if (error instanceof SarvamError && error.problem !== "failed") throw error;
    console.warn("Saaras didn't hear the answer, so Dictate tries:", errorKind(error));
    return dictate(clip, type, language);
  }
}

/** The same with Sarvam Dictate, for when Saaras fails. */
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
