import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import type { Problem } from "./sarvam";
import { readJson, updateJson } from "./store";

export const STORIES_PER_DAY = 100;
export const STORIES_PER_DEVICE = 10;
/** Spoken quiz answers, for everyone together. */
export const ANSWERS_PER_DAY = 400;
/** New translations of finished books, for everyone together. One costs about 3 to 5 credits. */
export const TRANSLATIONS_PER_DAY = 10;
/** Spoken answers in parent setup, for everyone together. */
export const SETUP_ANSWERS_PER_DAY = 50;
/** Each saved count uses up a Blob operation, so a server sets aside this many answers at a time. */
const ANSWERS_AT_ONCE = 10;
/** One story needs 2 paid steps. This leaves room for retries before it counts as another story. */
const STEPS_PER_STORY = 6;

const COOKIE = "talekeeper-device";

type Usage = { total: number; devices: Record<string, number>; steps: Record<string, number>; answers?: number; translations?: number; setupAnswers?: number; wrongLanguage?: number; wrongLanguageTwice?: number };
const EMPTY: Usage = { total: 0, devices: {}, steps: {} };

export type Limit = Extract<Problem, "day-limit" | "device-limit">;

export class LimitError extends Error {
  constructor(readonly problem: Limit) {
    super(`Daily limit reached: ${problem}`);
  }
}

/** The date in India, so the count starts again at midnight IST. */
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const usageFile = () => `usage/${today()}.json`;

function reached(usage: Usage, device: string | null): Limit | null {
  if (usage.total >= STORIES_PER_DAY) return "day-limit";
  return device && (usage.devices[device] ?? 0) >= STORIES_PER_DEVICE ? "device-limit" : null;
}

// Stored files have public addresses, so the counter keeps hashes. A cookie must stay private, and a book's id is enough to open it.
const hash = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 16);

async function knownDevice() {
  const value = (await cookies()).get(COOKIE)?.value;
  return value ? hash(value) : null;
}

/** Remembers this phone with a random id. It holds no personal details. Call before the slow work starts. */
export async function deviceId() {
  const jar = await cookies();
  const value = jar.get(COOKIE)?.value ?? randomUUID();
  jar.set(COOKIE, value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 365, path: "/" });
  return hash(value);
}

/** Whether this phone can start a new story now. Only reads the counter. */
export async function currentLimit(): Promise<Limit | null> {
  return reached((await readJson<Usage>(usageFile())) ?? EMPTY, await knownDevice());
}

/** Counts a paid step. Call just before spending credits. Throws LimitError if a new story is not allowed. */
export async function countStep(story: string, device: string) {
  const key = hash(story);
  await updateJson<Usage>(usageFile(), EMPTY, (usage) => {
    const steps = usage.steps[key] ?? 0;
    const next = { ...usage, steps: { ...usage.steps, [key]: steps + 1 } };
    if (steps % STEPS_PER_STORY !== 0) return next;
    const limit = reached(usage, device);
    if (limit) throw new LimitError(limit);
    return { ...next, total: usage.total + 1, devices: { ...usage.devices, [device]: (usage.devices[device] ?? 0) + 1 } };
  });
}

/** Counts a new translation. Call just before paying for it. Returns false once today's are used up. */
export const countTranslation = () => countOne("translations", TRANSLATIONS_PER_DAY);
/** The same, for a spoken answer in parent setup. */
export const countSetupAnswer = () => countOne("setupAnswers", SETUP_ANSWERS_PER_DAY);

/** Counts books that came back in the wrong language, and those that did so again. Compare with `total`, the day's stories. */
export const countWrongLanguage = (again: boolean) => countOne(again ? "wrongLanguageTwice" : "wrongLanguage", Infinity);

async function countOne(what: "translations" | "setupAnswers" | "wrongLanguage" | "wrongLanguageTwice", most: number): Promise<boolean> {
  let allowed = false;
  await updateJson<Usage>(usageFile(), EMPTY, (usage) => {
    const used = usage[what] ?? 0;
    allowed = used < most;
    return allowed ? { ...usage, [what]: used + 1 } : usage;
  });
  return allowed;
}

let reserved = { day: "", left: 0, full: false };
let turn: Promise<unknown> = Promise.resolve();

async function takeAnswer(): Promise<boolean> {
  const day = today();
  if (reserved.day !== day) reserved = { day, left: 0, full: false };
  if (reserved.left === 0 && !reserved.full) {
    let granted = 0;
    // Another server may change the count first. Then this runs again with the new count.
    await updateJson<Usage>(usageFile(), EMPTY, (usage) => {
      const used = usage.answers === undefined ? 0 : usage.answers;
      if (!Number.isInteger(used) || used < 0) throw new Error("The saved answer count is damaged");
      granted = Math.max(0, Math.min(ANSWERS_AT_ONCE, ANSWERS_PER_DAY - used));
      return { ...usage, answers: used + granted };
    });
    reserved = { day, left: granted, full: granted === 0 };
  }
  if (reserved.full) return false;
  reserved.left--;
  return true;
}

/**
 * Counts a spoken answer. Call just before paying for it. Returns false once today's answers are used up, and throws if
 * the count can't be saved, so an error never allows uncounted spending. Answers set aside by a server that stops go unused.
 */
export function countAnswer(): Promise<boolean> {
  const mine = turn.then(takeAnswer); // One at a time, so answers arriving together share one saved count.
  turn = mine.catch(() => {});
  return mine;
}
