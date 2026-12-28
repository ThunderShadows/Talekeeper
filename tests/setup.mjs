// Node 22.15+  node --experimental-transform-types --test tests/setup.mjs
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

registerHooks({
  resolve(name, context, next) {
    if (name === "next/headers") return next("next/headers.js", context);
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    if (name.startsWith("@/")) return next(new URL(`../${name.slice(2)}.ts`, import.meta.url).href, context);
    return next(name.startsWith("./") && context.parentURL?.includes("/lib/") && !context.parentURL.includes("node_modules") ? `${name}.ts` : name, context);
  },
});
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.BLOB_STORE_ID;
process.env.NODE_ENV = "development";
process.env.SARVAM_API_KEY = "offline-only";
const { QUESTIONS, PRIVACY, SETUP_LANGUAGES, chosen, cleanAnswers, firstLanguage, loadSetup, parseSetup, saveSetup } = await import("../lib/setup.ts");
const { LABELLED, label } = await import("../lib/labels.ts");
const { POST } = await import("../app/api/setup/answer/route.ts");

test("every question and tile has words in all three languages, and a saved clip", () => {
  for (const language of Object.keys(SETUP_LANGUAGES)) {
    assert.ok(PRIVACY[language]);
    for (const { id, ask, choices } of QUESTIONS) {
      assert.ok(ask[language]);
      assert.ok(choices.every(({ label }) => label[language]));
      assert.ok(existsSync(`public/setup/${language}-${id}.mp3`), `${language} ${id}`);
    }
  }
});

test("setup opens in the phone's first supported language", () => {
  assert.equal(firstLanguage(["kn-IN", "en-US", "en"]), "kn-IN");
  assert.equal(firstLanguage(["ta-IN", "hi", "en"]), "hi-IN");
  assert.equal(firstLanguage(["ta-IN", "kok"]), "en-IN");
  assert.equal(firstLanguage([]), "en-IN");
});

test("only answers that are on the tiles are kept", () => {
  const good = { age: "3-5", stories: ["funny", "animals"], length: "short", style: "calm", quiz: "both" };
  assert.deepEqual(cleanAnswers(good), good);
  assert.deepEqual(cleanAnswers({ age: "4", stories: ["funny", "funny", "scary", "magic", "family"], length: "", style: null, mood: "sad" }), { stories: ["funny", "magic"] });
  for (const damaged of [null, "short", [], { stories: "funny" }, { stories: [{}] }]) assert.deepEqual(cleanAnswers(damaged), {});
  assert.deepEqual(chosen({ stories: ["funny"], length: "short" }).map((one) => one["hi-IN"]), ["मज़ेदार", "छोटी"]);
});

test("answers survive a reload, and damaged or blocked storage counts as no setup", (t) => {
  const kept = new Map();
  globalThis.localStorage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) };
  t.after(() => { delete globalThis.localStorage; });
  const setup = { age: "6-8", stories: ["funny"], language: "kn-IN", nickname: "Chinnu", finished: true };
  saveSetup(setup);
  assert.deepEqual(parseSetup(loadSetup()), setup);
  for (const damaged of ["", "{", "null", "[]", '"x"']) assert.deepEqual(parseSetup(damaged), {});
  assert.deepEqual(parseSetup('{"language":"constructor"}'), {});
  assert.deepEqual(parseSetup('{"language":"kn-IN"}'), { language: "kn-IN" });
  assert.deepEqual(parseSetup('{"language":"xx","nickname":7,"finished":"yes"}'), {});
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  saveSetup(setup);
  assert.equal(loadSetup(), "");
});

async function inFolder(t) {
  const cwd = process.cwd();
  const folder = await mkdtemp(join(tmpdir(), "talekeeper-test-"));
  process.chdir(folder);
  t.after(async () => { process.chdir(cwd); await rm(folder, { recursive: true, force: true }); });
}
const send = (type = "audio/webm", body = "sound") => POST(new Request("http://localhost/api/setup/answer", { method: "POST", headers: { "Content-Type": type }, body }));

test("a spoken answer becomes tiles, a guess is dropped, and only the daily count is saved", async (t) => {
  await inFolder(t);
  const asked = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    asked.push(new URL(url).pathname);
    if (url.endsWith("/speech-to-text")) {
      assert.equal(init.body.get("model"), "saaras:v4");
      return Response.json({ transcript: "छोटी और मज़ेदार कहानियाँ" });
    }
    assert.equal(JSON.parse(init.body).model, "sarvam-105b");
    return Response.json({ choices: [{ message: { content: JSON.stringify({ picks: [{ said: "छोटी", tile: "length:short" }, { said: "मज़ेदार कहानियाँ", tile: "stories:funny" }, { said: "जानवर", tile: "stories:animals" }, { said: "", tile: "age:3-5" }] }) } }] });
  });
  const response = await send();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { heard: "छोटी और मज़ेदार कहानियाँ", answers: { length: "short", stories: ["funny"] } });
  assert.deepEqual(asked, ["/speech-to-text", "/v2/chat/completions"]);
  assert.deepEqual(await readdir(".data"), ["usage"]);
  const saved = await readFile(`.data/usage/${(await readdir(".data/usage"))[0]}`, "utf8");
  assert.deepEqual(JSON.parse(saved), { total: 0, devices: {}, steps: {}, setupAnswers: 1 });
});

test("spoken answers stop at 50 a day, and bad clips never reach Sarvam or the count", async (t) => {
  await inFolder(t);
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => { calls++; return Response.json({ transcript: "" }); });
  assert.equal((await send("text/plain")).status, 415);
  assert.equal((await send("audio/webm", "")).status, 400);
  assert.equal((await send("audio/webm", "x".repeat(500_001))).status, 413);
  assert.equal(calls, 0);
  const replies = await Promise.all(Array.from({ length: 55 }, () => send()));
  assert.equal(replies.filter(({ status }) => status === 200).length, 50);
  assert.equal(calls, 50);
  assert.deepEqual(await replies.at(-1).json(), { problem: "limit" });
});

test("when Sarvam fails, the parent's words are not logged", async (t) => {
  await inFolder(t);
  const logged = t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async (url) => url.endsWith("/speech-to-text") ? Response.json({ transcript: "secret words" }) : Response.json({ choices: [{ message: { content: "secret words" } }] }));
  assert.equal((await send()).status, 502);
  assert.doesNotMatch(JSON.stringify(logged.mock.calls.map((call) => call.arguments)), /secret/);
});

test("a label is found by its English words, with its numbers and names, or stays in English", () => {
  const words = { "Page {0} of {1}": "{1} में से पन्ना {0}", "Told by {0}": "{0} की कहानी", Dadi: "दादी", Short: "छोटी", Calm: "शांत", "Why? (now)": "क्यों?" };
  assert.equal(label(words, "Page 2 of 5"), "5 में से पन्ना 2");
  assert.equal(label(words, "Told by Dadi"), "दादी की कहानी");
  assert.equal(label(words, "Told by Asha"), "Asha की कहानी");
  assert.equal(label(words, "Short · Calm"), "छोटी · शांत");
  assert.equal(label(words, "Why? (now)"), "क्यों?");
  assert.equal(label(words, "constructor"), "constructor");
  assert.equal(label(undefined, "Short"), "Short");
  assert.deepEqual(LABELLED.slice(0, 3), Object.keys(SETUP_LANGUAGES));
});
