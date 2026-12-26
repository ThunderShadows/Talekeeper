// Node 22.15+  node --experimental-transform-types --test tests/just-saved.mjs
// Checks that a step still starts when Vercel's cache says "not found" for a file that was just saved. Nothing leaves this computer.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { MockAgent, setGlobalDispatcher } from "undici";

registerHooks({
  resolve(name, context, next) {
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    if (name === "next/headers") return next("next/headers.js", context);
    if (name.startsWith("./") && context.parentURL?.endsWith(".ts")) return next(`${name}.ts`, context);
    return next(name, context);
  },
});
Object.assign(process.env, { NODE_ENV: "production", BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_test_secret", VERCEL_BLOB_RETRIES: "0" });
delete process.env.BLOB_STORE_ID;
const { startNarration } = await import("../lib/narrate.ts");
const { startStorybook } = await import("../lib/storybook.ts");
const { discardStory, getSavedStory, saveStory } = await import("../lib/saved.ts");

const id = "a".repeat(32);
const draft = { id, language: "hi-IN", createdAt: new Date().toISOString(), pages: [{ text: "एक" }, { text: "दो" }] };

/** The cache can miss a fixed number of reads for all files or just the named ones. */
function store(t, saved, misses, broken = false) {
  t.mock.method(console, "warn", () => {});
  t.mock.method(globalThis, "setTimeout", (done) => setImmediate(done)); // No real waiting.
  const seen = { reads: {}, asked: 0, written: [], deleted: [] };
  const agent = new MockAgent();
  agent.disableNetConnect();
  setGlobalDispatcher(agent);
  agent.get(/blob\.vercel-storage\.com/).intercept({ path: () => true }).reply(({ path }) => {
    const name = path.slice(1).split("?")[0];
    const count = (seen.reads[name] = (seen.reads[name] ?? 0) + 1);
    if (!(name in saved) || count <= (typeof misses === "number" ? misses : misses[name] ?? 0)) return { statusCode: 404, data: "" };
    return { statusCode: 200, data: JSON.stringify(saved[name]), responseOptions: { headers: { "content-type": "application/json", etag: '"1"' } } };
  }).persist();
  const api = agent.get("https://vercel.com");
  api.intercept({ path: (path) => path.startsWith("/api/blob/delete"), method: "POST" }).reply(200, ({ body }) => {
    seen.deleted.push(...JSON.parse(body).urls);
    return {};
  }).persist();
  api.intercept({ path: (path) => path.startsWith("/api/blob"), method: "PUT" }).reply(200, ({ path }) => {
    seen.written.push(new URL(path, "https://x").searchParams.get("pathname"));
    return { url: "https://x/y", pathname: "y" };
  }).persist();
  api.intercept({ path: (path) => path.startsWith("/api/blob"), method: "GET" }).reply(({ path }) => {
    seen.asked++;
    if (broken) return { statusCode: 403, data: { error: { code: "forbidden" } } };
    const name = new URL(path, "https://x").searchParams.get("url");
    return name in saved ? { statusCode: 200, data: { url: `https://x/${name}`, pathname: name, size: 1, uploadedAt: new Date().toISOString() } }
      : { statusCode: 404, data: { error: { code: "not_found" } } };
  }).persist();
  return seen;
}

test("narration starts for a finished book the cache still calls missing", async (t) => {
  const seen = store(t, { [`storybooks/${id}/draft.json`]: draft, [`storybooks/${id}/state.json`]: { status: "working", at: Date.now() } }, 3);
  const started = await startNarration(id, false);
  assert.equal(started?.state.status, "working");
  assert.equal(started.state.total, 2);
  assert.ok(started.run);
  assert.deepEqual(seen.written, [`storybooks/${id}/narration.json`]);
});

test("the storybook step finds words the cache still calls missing", async (t) => {
  store(t, { [`transcripts/${id}/transcript.json`]: { recording: "x", transcript: "बहुत छोटी", language: "hi-IN" } }, 3);
  // "Too short" shows the words were read. A missing transcript would return null.
  assert.deepEqual((await startStorybook(id, false, "device")).state, { id, status: "failed", problem: "short" });
});

test("a book that really is missing is refused at once", async (t) => {
  const seen = store(t, {}, 0);
  assert.equal(await startNarration(id, false), null);
  assert.equal(seen.reads[`storybooks/${id}/draft.json`], 1);
  assert.equal(seen.asked, 1);
  assert.deepEqual(seen.written, []);
});

test("it gives up if the cache never catches up, and reports other store errors", async (t) => {
  const book = { [`storybooks/${id}/draft.json`]: draft };
  const seen = store(t, book, 99);
  assert.equal(await startNarration(id, false), null);
  assert.equal(seen.reads[`storybooks/${id}/draft.json`], 11);
  t.mock.restoreAll();
  store(t, book, 99, true);
  await assert.rejects(startNarration(id, false));
});

const storyFile = `stories/${id}.json`;
const audio = `storybooks/${id}/${"b".repeat(64)}.mp3`;
const pages = [{ text: "एक", audio: `https://x/${audio}` }];
const unsaved = {
  [`storybooks/${id}/draft.json`]: draft,
  [`storybooks/${id}/narration.json`]: { status: "done", pages },
  [`transcripts/${id}/transcript.json`]: { recording: "recordings/recording-test.webm" },
};
const story = { ...draft, pages, teller: { name: "Nani" } };
const saved = { ...unsaved, [storyFile]: story };

test("discard keeps saved narration even when the cache never shows the save", async (t) => {
  const seen = store(t, saved, { [storyFile]: 99 });
  assert.equal(await discardStory(id), false);
  assert.deepEqual(seen.deleted, []);
});

test("discard removes narration when the store confirms the book is unsaved", async (t) => {
  const seen = store(t, unsaved, 0);
  assert.equal(await discardStory(id), true);
  assert.ok(seen.deleted.includes(audio));
});

test("discard leaves the files alone if the store cannot confirm the save", async (t) => {
  const seen = store(t, saved, { [storyFile]: 99 }, true);
  await assert.rejects(discardStory(id));
  assert.deepEqual(seen.deleted, []);
});

test("a reader can open a saved book after a short cache delay", async (t) => {
  store(t, saved, { [storyFile]: 2 });
  assert.deepEqual(await getSavedStory(id), story);
});

test("retrying a save after a lost reply keeps the first teller", async (t) => {
  const seen = store(t, saved, { [storyFile]: 2 });
  assert.deepEqual(await saveStory(id, { name: "Nana" }), story);
  assert.deepEqual(seen.written, []);
});

test("a confirmed save cannot be overwritten when the cache never catches up", async (t) => {
  const seen = store(t, saved, { [storyFile]: 99 });
  await assert.rejects(saveStory(id, { name: "Nana" }));
  assert.deepEqual(seen.written, []);
});
