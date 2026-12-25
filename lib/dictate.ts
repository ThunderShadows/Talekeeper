import "server-only";
import { EXTENSIONS } from "./recording";
import { sarvam } from "./sarvam";

/** Turns a child's short spoken answer into text with Sarvam Dictate. The clip is never saved by us. */
export async function dictate(clip: Blob, type: string, language: string): Promise<{ text: string; transcript: string }> {
  const form = new FormData();
  form.set("file", new Blob([clip], { type }), `answer.${EXTENSIONS[type]}`);
  form.set("model", "dictate-v1-2026-11-05");
  form.set("mode", "transcribe");
  form.set("language_code", language === "od-IN" ? "or-IN" : language); // Dictate has its own code for Odia.
  const reply = await sarvam("/v2/dictate", { method: "POST", body: form }, 20_000);
  if (typeof reply.text !== "string") throw new Error("Dictate returned no text");
  return { text: reply.text, transcript: typeof reply.transcript === "string" ? reply.transcript : "" };
}

export const ANSWERS_PER_DEVICE = 60;
export const ANSWERS_PER_SERVER = 400;
let used = { day: "", total: 0, devices: new Map<string, number>() };

/**
 * Counts a spoken answer, or returns false at the daily limit. This is kept in the server's memory, because saving it
 * would use up our Blob operations. A new server starts from 0, so it slows misuse down but is not a hard cap.
 */
export function countAnswer(device: string): boolean {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  if (used.day !== day) used = { day, total: 0, devices: new Map() };
  const mine = used.devices.get(device) ?? 0;
  if (mine >= ANSWERS_PER_DEVICE || used.total >= ANSWERS_PER_SERVER) return false;
  used.total++;
  used.devices.set(device, mine + 1);
  return true;
}
