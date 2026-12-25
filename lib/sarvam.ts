import "server-only";

const API = "https://api.sarvam.ai";

export type Problem = "credits" | "setup" | "busy" | "silent" | "short" | "day-limit" | "device-limit" | "failed";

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

/** Calls Sarvam from the server. Never retries by itself. */
export async function sarvam(path: string, init: RequestInit = {}, timeout = 60_000) {
  const response = await fetch(API + path, {
    ...init,
    headers: { ...init.headers, "api-subscription-key": process.env.SARVAM_API_KEY ?? "" },
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) throw new SarvamError(response.status, (await response.text()).slice(0, 300));
  return response.json();
}

export const post = (path: string, body: unknown, timeout?: number) =>
  sarvam(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, timeout);
