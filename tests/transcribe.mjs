// Node 22.15+  node --experimental-transform-types --test tests/transcribe.mjs
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

registerHooks({
  resolve(name, context, next) {
    if (name === "next/headers") return next("next/headers.js", context);
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    if (name.startsWith("./") && context.parentURL?.endsWith(".ts")) return next(name + ".ts", context);
    return next(name, context);
  },
});
const { startTranscript, checkTranscript } = await import("../lib/transcribe.ts");
process.env.NODE_ENV = "development";
process.env.SARVAM_API_KEY = "offline-only";
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.BLOB_STORE_ID;

const recording = "recordings/recording-test.webm";
const file = `.data/${recording}`;
const words = (transcript) => Response.json({ transcript, language_code: "hi-IN" });

async function setUp(t, reply) {
  const cwd = process.cwd();
  const dir = await mkdtemp(join(tmpdir(), "talekeeper-test-"));
  process.chdir(dir);
  t.after(async () => { process.chdir(cwd); await rm(dir, { recursive: true, force: true }); });
  await mkdir(".data/recordings", { recursive: true });
  await writeFile(file, "voice");
  return t.mock.method(globalThis, "fetch", reply).mock;
}
const start = (retry = false, seconds = 5) => startTranscript(recording, seconds, retry, "phone");

test("the recording is deleted once its words are saved, and a retry reuses them", async (t) => {
  const calls = await setUp(t, async () => words("एक कहानी"));
  assert.equal((await start()).status, "done");
  assert.equal(existsSync(file), false);
  assert.equal((await start(true)).transcript, "एक कहानी");
  assert.equal(calls.callCount(), 1);
});

test("a failed transcription keeps the recording, so trying again works", async (t) => {
  let paid = false;
  await setUp(t, async () => (paid ? words("एक कहानी") : new Response("{}", { status: 402 })));
  await assert.rejects(start());
  assert.ok(existsSync(file));
  paid = true;
  assert.equal((await start(true)).status, "done");
  assert.equal(existsSync(file), false);
});

test("a long recording is kept while Sarvam works, then deleted", async (t) => {
  let state = "Running";
  await setUp(t, async (url) => {
    if (url.endsWith("/job/v1")) return Response.json({ job_id: "job" });
    if (url.endsWith("/upload-files")) return Response.json({ upload_urls: { "story.webm": { file_url: "https://files.test/up" } } });
    if (url.endsWith("/status")) return Response.json({ job_state: state, job_details: [{ outputs: [{ file_name: "0.json" }] }] });
    if (url.endsWith("/download-files")) return Response.json({ download_urls: { "0.json": { file_url: "https://files.test/down" } } });
    return words("लंबी कहानी");
  });
  const { id, status } = await start(false, 60);
  assert.equal(status, "working");
  assert.equal((await checkTranscript(id)).status, "working");
  assert.ok(existsSync(file));
  state = "Completed";
  assert.equal((await checkTranscript(id)).transcript, "लंबी कहानी");
  assert.equal(existsSync(file), false);
});

test("a recording without words is deleted too", async (t) => {
  await setUp(t, async () => words("  "));
  assert.equal((await start()).problem, "silent");
  assert.equal(existsSync(file), false);
});

test("a failed clean-up doesn't lose the story", async (t) => {
  t.mock.method(console, "error", () => {});
  await setUp(t, async () => {
    await rm(file);
    await mkdir(file); // A folder can't be deleted as a file.
    return words("एक कहानी");
  });
  assert.equal((await start()).status, "done");
  assert.ok(existsSync(file));
});

test("a second request that arrives late gets the finished words", async (t) => {
  await setUp(t, async () => words("एक कहानी"));
  await start();
  assert.equal((await start()).status, "done");
  await rm(".data/transcripts", { recursive: true });
  assert.equal(await start(), null);
});
