// Node 22.15+  node --experimental-transform-types --test tests/narration.mjs
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

// Resolve Next's server-only marker and extensionless TypeScript imports without a test dependency.
registerHooks({
  resolve(name, context, next) {
    if (name === "next/headers") return next("next/headers.js", context);
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    if (name.startsWith("./") && context.parentURL?.endsWith(".ts")) return next(name + ".ts", context);
    return next(name, context);
  },
});
const { startNarration, checkNarration, narrationProgress, narratePage } = await import("../lib/narrate.ts");
const { writeJson } = await import("../lib/store.ts");
const audio = await readFile("seed/storybooks/sher-aur-khargosh/page-1.mp3", "base64");
const id = "a".repeat(32);
const draft = { id, language: "hi-IN", createdAt: new Date().toISOString(), pages: ["एक", "दो", "तीन"].map(text => ({ text })) };

test("resume only missing pages and never synthesize during playback", async t => {
  const cwd = process.cwd();
  const dir = await mkdtemp(join(tmpdir(), "talekeeper-test-"));
  process.chdir(dir);
  t.after(async () => {
    process.chdir(cwd);
    await rm(dir, { recursive: true, force: true });
  });
  process.env.NODE_ENV = "development";
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_STORE_ID;
  const calls = [];
  const fetchMock = t.mock.method(globalThis, "fetch", async (_url, init) => {
    const body = JSON.parse(init.body);
    calls.push(body);
    if (calls.length === 2) return new Response(null, { status: 402 });
    return new Response(Buffer.from(audio, "base64"));
  });
  process.env.SARVAM_API_KEY = "offline-only";
  assert.equal(await startNarration(id, false), null);
  assert.equal(await narrationProgress(id), null, "no such book");
  await writeJson(`storybooks/${id}/draft.json`, draft);
  assert.deepEqual(await narrationProgress(id), { status: "working", completed: 0 }, "a book whose status isn't readable yet is not an error");
  assert.equal(await checkNarration(id), null, "checking doesn't start narration");
  assert.equal(calls.length, 0, "checking spends nothing");
  // Either request may finish reading the draft first. Only one may start paid work.
  const jobs = await Promise.all([startNarration(id, false), startNarration(id, false)]);
  const runners = jobs.filter(job => job.run);
  assert.equal(runners.length, 1);
  assert.equal((await startNarration(id, false)).run, undefined);
  await runners[0].run();
  assert.deepEqual(await checkNarration(id), { status: "failed", problem: "credits" });
  assert.equal((await startNarration(id, false)).run, undefined);
  assert.equal(calls.length, 2);

  await (await startNarration(id, true)).run();
  const done = await checkNarration(id);
  assert.equal(done.status, "done");
  assert.deepEqual(await narrationProgress(id), done);
  assert.deepEqual(calls.map(c => c.text), ["एक", "दो", "दो", "तीन"]);
  assert.ok(calls.every(c => c.model === "bulbul:v4-flash" && c.language_code === "hi-IN" && c.output_audio_codec === "mp3" && c.output_audio_bitrate === "64k"));
  for (const page of done.pages) {
    const file = new URL(page.audio, "http://localhost").searchParams.get("clip");
    assert.equal(await readFile(`.data/storybooks/${id}/${file}`, "base64"), audio);
  }
  assert.deepEqual((await startNarration(id, true)).state, done);
  assert.equal(calls.length, 4);

  const tamil = { ...draft, language: "ta-IN", pages: [{ text: "வணக்கம்" }] };
  const pair = await Promise.all([narratePage(tamil, 0), narratePage(tamil, 0)]);
  assert.deepEqual(pair[0], pair[1]);
  assert.equal(calls.length, 5);
  assert.equal(calls.at(-1).language_code, "ta-IN");
  assert.equal(calls.at(-1).speaker, "gokul_ta_narration");
  await assert.rejects(narratePage({ ...draft, language: "xx" }, 0));
  await assert.rejects(narratePage({ ...draft, pages: [{ text: "x".repeat(2501) }] }, 0));
  assert.equal(calls.length, 5);
  const invalid = Buffer.alloc(500);
  invalid.write("ID3");
  fetchMock.mock.mockImplementationOnce(async () => new Response(invalid));
  const edited = { ...draft, pages: [{ text: "चार" }] };
  await assert.rejects(narratePage(edited, 0), /Invalid narration audio/);
  assert.notEqual((await narratePage(edited, 0)).audio, done.pages[0].audio);
  assert.equal(calls.length, 6);
});
