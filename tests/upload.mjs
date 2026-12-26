// Node 22.15+  node --experimental-transform-types --test tests/upload.mjs
// Checks that a phone can get permission to upload with every way Vercel connects a Blob store. Nothing leaves this computer.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { MockAgent, setGlobalDispatcher } from "undici";

const root = pathToFileURL(`${process.cwd()}/`);
registerHooks({
  resolve(name, context, next) {
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    if (name === "next/headers") return { url: "data:text/javascript,export const cookies = async () => ({ get() {}, set() {} })", shortCircuit: true };
    if (name === "next/server") return { url: "data:text/javascript,export const after = (task) => globalThis.later.push(task)", shortCircuit: true };
    if (name.startsWith("@/")) return next(new URL(`${name.slice(2)}.ts`, root).href, context);
    if (name.startsWith("./") && context.parentURL?.endsWith(".ts")) return next(`${name}.ts`, context);
    return next(name, context);
  },
});
const { POST } = await import("../app/api/recordings/upload/route.ts");

process.env.VERCEL_BLOB_RETRIES = "0";
const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const signIn = `${part({ alg: "none" })}.${part({ exp: Date.now() / 1000 + 36_000 })}.x`;
const NAMES = ["BLOB_STORE_ID", "BLOB_READ_WRITE_TOKEN", "BLOB_WEBHOOK_PUBLIC_KEY", "VERCEL_OIDC_TOKEN"];

/** Asks for an upload with these settings, and records what the app asks Vercel for. */
async function ask(settings, pathname = "recordings/recording.webm", { blobs = [], savedLate = [], broken = false, unsure = false } = {}) {
  globalThis.later = [];
  for (const name of NAMES) delete process.env[name];
  Object.assign(process.env, { NODE_ENV: "production" }, settings);
  const asked = [];
  const agent = new MockAgent();
  agent.disableNetConnect();
  setGlobalDispatcher(agent);
  // Reads go through a cache, which here always has an old "not found".
  agent.get(/blob\.vercel-storage\.com/).intercept({ path: () => true }).reply(404, "").persist();
  const api = agent.get("https://vercel.com");
  const deleted = [];
  api.intercept({ path: (path) => path.startsWith("/api/blob") && path.includes("url=") }).reply(({ path }) => {
    if (unsure) return { statusCode: 403, data: { error: { code: "forbidden" } } };
    const name = new URL(path, "https://x").searchParams.get("url");
    return savedLate.some((id) => name === `stories/${id}.json`) ? { statusCode: 200, data: { url: "", pathname: name, size: 1, uploadedAt: new Date().toISOString() } }
      : { statusCode: 404, data: { error: { code: "not_found" } } };
  }).persist();
  api.intercept({ path: (path) => path.startsWith("/api/blob/delete"), method: "POST" }).reply(broken ? 403 : 200, ({ body }) => { deleted.push(...JSON.parse(body).urls); return broken ? { error: { code: "forbidden" } } : {}; }).persist();
  api.intercept({ path: (path) => path.startsWith("/api/blob") && !path.includes("signed-token") && !path.includes("delete") && !path.includes("url=") }).reply(200, { blobs, hasMore: false }).persist();
  api.intercept({ path: "/api/blob/signed-token", method: "POST" }).reply(200, ({ body }) => {
    const limits = JSON.parse(body);
    asked.push(limits);
    return { delegationToken: `${part({ storeId: "store_test", ...limits })}.x`, clientSigningToken: "test", validUntil: limits.validUntil };
  }).persist();
  const body = JSON.stringify({ type: "blob.generate-presigned-url", payload: { pathname, clientPayload: null, multipart: false } });
  const response = await POST(new Request("http://localhost/api/recordings/upload", { method: "POST", body }));
  const before = deleted.length;
  for (const task of globalThis.later) await task();
  return { status: response.status, reply: await response.json(), asked, before, deleted };
}

const store = { BLOB_STORE_ID: "store_test", VERCEL_OIDC_TOKEN: signIn };
for (const [name, settings] of [
  ["a new store", { ...store, BLOB_WEBHOOK_PUBLIC_KEY: "test" }],
  ["a new store without the webhook key", store],
  ["an older store with only a token", { BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_test_secret" }],
]) {
  test(`${name} allows one small audio upload with a random name`, async () => {
    const { status, reply, asked } = await ask(settings);
    assert.equal(status, 200);
    assert.equal(reply.presignedUrlPayload.params["vercel-blob-add-random-suffix"], "true");
    assert.equal(asked.length, 1);
    assert.deepEqual([asked[0].pathname, asked[0].operations, asked[0].maximumSizeInBytes], ["recordings/recording.webm", ["put"], 10 * 1024 * 1024]);
    assert.ok(asked[0].allowedContentTypes.every((type) => type.startsWith("audio/")));
    assert.ok(asked[0].validUntil - Date.now() <= 10 * 60 * 1000);
  });
}

test("missing settings and other file names are refused", async (t) => {
  t.mock.method(console, "error", () => {});
  for (const [settings, pathname] of [[{}], [{ BLOB_WEBHOOK_PUBLIC_KEY: "test" }], [store, "stories/a.json"], [store, "../recording.webm"], [store, "recordings/recording.txt"]]) {
    const { status, asked } = await ask(settings, pathname);
    assert.deepEqual([status, asked.length], [400, 0]);
  }
});

const hoursAgo = (hours) => new Date(Date.now() - hours * 3_600_000).toISOString();
const file = (pathname, hours, size = 10) => ({ pathname, url: `https://test.public.blob.vercel-storage.com/${pathname}`, downloadUrl: "", size, uploadedAt: hoursAgo(hours), etag: "x" });
const [left, kept, busy, late, recent] = ["a", "b", "c", "d", "e"].map((letter) => letter.repeat(32));
const mp3 = `${"1".repeat(64)}.mp3`;
const old = [
  "recordings/recording-old.webm", `transcripts/${left}/job.json`, `transcripts/${left}/transcript.json`,
  ...["state.json", "draft.json", "narration.json", mp3].map((name) => `storybooks/${left}/${name}`),
];
const blobs = [
  ...old.map((name) => file(name, 26)),
  file("recordings/recording-new.webm", 24.5), file(`storybooks/${recent}/draft.json`, 24.5),
  file(`stories/${kept}.json`, 90), file(`transcripts/${kept}/transcript.json`, 91), file(`storybooks/${kept}/${mp3}`, 91),
  file(`transcripts/${busy}/transcript.json`, 40), file(`storybooks/${busy}/${mp3}`, 1),
  file(`storybooks/${late}/${mp3}`, 50),
  // Files the app didn't make, some in the same folders.
  ...["usage/2026-01-01.json", "something-else.json", "recordings/notes.txt", "recordings/recording-notes.txt", "recordings/recording-old.webm.bak",
    `transcripts/${left}/notes.txt`, `storybooks/${left}/consent.pdf`, `storybooks/${left}/page.mp3`, `storybooks/${left}/more/${mp3}`, `storybooks/${left}/transcript.json`,
  ].map((name) => file(name, 900)),
];

test("asking to upload clears recordings and unsaved books left for over a day, and nothing else", async (t) => {
  t.mock.method(console, "log", () => {});
  const { status, before, deleted } = await ask(store, undefined, { blobs, savedLate: [late] });
  assert.equal(status, 200);
  assert.equal(before, 0, "the reply doesn't wait for the clean-up");
  assert.deepEqual(deleted.sort(), old.toSorted());
});

test("a failed clean-up doesn't stop the upload", async (t) => {
  const errors = t.mock.method(console, "error", () => {});
  assert.equal((await ask(store, undefined, { blobs, broken: true })).status, 200);
  assert.equal(errors.mock.callCount(), 1);
});

test("nothing from a book is deleted if the store can't say whether it was saved", async (t) => {
  const errors = t.mock.method(console, "error", () => {});
  const { status, deleted } = await ask(store, undefined, { blobs: [file(`storybooks/${left}/${mp3}`, 50)], unsure: true });
  assert.deepEqual([status, deleted, errors.mock.callCount()], [200, [], 1]);
});

test("a full store refuses the upload, but still clears what was abandoned", async (t) => {
  for (const method of ["log", "error"]) t.mock.method(console, method, () => {});
  const { status, asked, deleted } = await ask(store, undefined, { blobs: [file("recordings/recording-old.webm", 26, 701 * 1024 * 1024)] });
  assert.deepEqual([status, asked.length, deleted], [400, 0, ["recordings/recording-old.webm"]]);
});

test("a book can't be saved or narrated once the clean-up may be deleting it", async (t) => {
  for (const name of NAMES) delete process.env[name];
  Object.assign(process.env, { NODE_ENV: "development" });
  t.mock.method(console, "log", () => {});
  const { saveStory } = await import("../lib/saved.ts");
  const { cleanUp } = await import("../lib/clean-up.ts");
  const { startNarration } = await import("../lib/narrate.ts");
  const start = process.cwd();
  const folder = await mkdtemp(join(tmpdir(), "talekeeper-saved-"));
  process.chdir(folder);
  t.after(async () => { process.chdir(start); await rm(folder, { recursive: true, force: true }); });

  const audio = `storybooks/${left}/${mp3}`;
  const names = [`transcripts/${left}/transcript.json`, `storybooks/${left}/draft.json`, `storybooks/${left}/narration.json`, audio];
  const make = async (hours) => {
    await rm(".data", { recursive: true, force: true });
    const draft = { id: left, title: "x", language: "hi-IN", createdAt: hoursAgo(hours), transcript: "x", pages: [{ text: "x" }], quiz: [] };
    const contents = [{ recording: "recordings/recording-x.webm", transcript: "x", language: "hi-IN" }, draft, { status: "done", pages: [{ text: "x", audio }] }, "sound"];
    for (const [i, name] of names.entries()) {
      await mkdir(dirname(join(".data", name)), { recursive: true });
      await writeFile(join(".data", name), JSON.stringify(contents[i]));
    }
    return names.map((name) => file(name, hours)).map((blob) => ({ ...blob, uploadedAt: new Date(blob.uploadedAt) }));
  };
  const has = (name) => existsSync(join(".data", name));
  // In every order, and at the same time: a saved story always keeps its audio.
  for (const hours of [1, 23.9, 24.1, 24.9, 25.1, 72]) {
    for (const order of ["save first", "clean first", "together"]) {
      const files = await make(hours);
      const steps = [() => saveStory(left, { name: "x" }), () => cleanUp(files)];
      let story;
      if (order === "together") [story] = await Promise.all(steps.map((step) => step()));
      else for (const step of order === "save first" ? steps : steps.toReversed()) story = (await step()) ?? story;
      const label = `${hours} hours, ${order}`;
      // Once the clean-up has deleted a book there is no date left to prove its age, so it only counts as not ready.
      const expected = hours < 24 ? "saved" : hours > 25 && order === "clean first" ? null : "expired";
      if (order !== "together" || hours < 25) assert.equal(story?.id ? "saved" : story ?? null, expected, label);
      else assert.ok(!story?.id, label);
      assert.equal(has(`stories/${left}.json`), hours < 24, label);
      assert.equal(has(audio), hours < 25, label);
    }
  }
  // A fresh book with a file that seems missing isn't expired, and saves on the next try.
  for (const name of names.slice(0, 3)) {
    await make(0.01);
    await rename(join(".data", name), "hidden");
    assert.equal(await saveStory(left, { name: "x" }), null, name);
    assert.equal(has(`stories/${left}.json`), false);
    await rename("hidden", join(".data", name));
    assert.equal((await saveStory(left, { name: "x" })).id, left, name);
  }
  // An expired book must not pay for narration, on the first try or a retry. One that is still in time may.
  const paid = t.mock.method(globalThis, "fetch", async () => { throw new Error("no network"); });
  for (const [hours, runs] of [[24.5, false], [23.5, true]]) for (const failedBefore of [false, true]) {
    await make(hours);
    const state = join(".data", names[2]);
    if (failedBefore) await writeFile(state, JSON.stringify({ status: "failed", problem: "failed" }));
    else await rm(state);
    const job = await startNarration(left, failedBefore);
    assert.equal(!!job.run, runs, `${hours} hours`);
    if (!runs) assert.deepEqual(job.state, { status: "failed", problem: "expired" });
  }
  assert.equal(paid.mock.callCount(), 0);
  // Saving twice still works later, because the story is already safe.
  await make(1);
  await saveStory(left, { name: "x" });
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 90 * 3_600_000 });
  assert.equal((await saveStory(left, { name: "x" })).id, left);
});
