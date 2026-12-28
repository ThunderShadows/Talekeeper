import "server-only";
import timers from "node:timers/promises";

const API = "https://api.sarvam.ai";

export type Problem = "credits" | "setup" | "busy" | "silent" | "short" | "day-limit" | "device-limit" | "expired" | "failed";

export class SarvamError extends Error {
  constructor(readonly status: number, detail: string) {
    super(`Sarvam returned ${status}: ${detail}`);
  }
  get problem(): Problem {
    if (this.status === 402) return "credits";
    if (this.status === 401 || this.status === 403) return "setup";
    return this.status === 429 ? "busy" : "failed";
  }
}

/** An error whose message is ours, so it can't hold a family's words. */
export class RejectedReply extends Error {}

/** What is safe to log. Other messages can quote Sarvam's reply, and so a family's story. */
export function errorKind(error: unknown): string {
  if (error instanceof SarvamError) return `Sarvam ${error.status}`;
  return error instanceof RejectedReply ? error.message : error instanceof Error ? error.name : "unknown error";
}

const MAX_WAIT_SECONDS = 20;

/** How long Sarvam asked us to wait, in seconds, or null if it didn't say. */
function retryAfter(response: Response) {
  const value = response.headers.get("retry-after");
  if (!value) return null;
  const seconds = /^\d+$/.test(value) ? Number(value) : (Date.parse(value) - Date.now()) / 1000;
  return Number.isFinite(seconds) ? Math.max(0, seconds) : null;
}

/**
 * Calls Sarvam from the server. Only a 429 with a short Retry-After is tried again, and only once.
 * Everything else, including 402 (no credits), fails straight away.
 */
export async function request(path: string, init: RequestInit = {}, timeout = 60_000): Promise<Response> {
  // Both attempts, the wait and the response body share the caller's deadline.
  const signal = AbortSignal.timeout(timeout);
  const send = () => fetch(API + path, {
    ...init,
    headers: { ...init.headers, "api-subscription-key": process.env.SARVAM_API_KEY ?? "" },
    signal,
  });
  let response = await send();
  const wait = response.status === 429 ? retryAfter(response) : null;
  if (wait !== null && wait <= MAX_WAIT_SECONDS) {
    await response.body?.cancel();
    await timers.setTimeout(wait * 1000, undefined, { signal });
    response = await send();
  }
  if (!response.ok) throw new SarvamError(response.status, (await response.text()).slice(0, 300));
  return response;
}

export const sarvam = async (path: string, init?: RequestInit, timeout?: number) => (await request(path, init, timeout)).json();

export const post = (path: string, body: unknown, timeout?: number) =>
  sarvam(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, timeout);
