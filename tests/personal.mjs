// Node 22.15+  node --experimental-transform-types --test tests/personal.mjs
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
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
process.env.NODE_ENV = "development";
process.env.SARVAM_API_KEY = "offline-only";
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.BLOB_STORE_ID;
const { checkStorybook, instructions, punctuate, startStorybook } = await import("../lib/storybook.ts");
const { startNarration } = await import("../lib/narrate.ts");
const { bookWishes, madeFor, readingPace } = await import("../lib/setup.ts");
const { writeJson } = await import("../lib/store.ts");
const audio = await readFile("seed/storybooks/sher-aur-khargosh/page-1.mp3");

const PAGES = ["The hare hid behind a tree.", "He promised to come back.", "He came back and they were friends."];
const book = (pages = PAGES) => JSON.stringify({
  title: "The Hare", pages: pages.map((text) => ({ text })),
  quiz: [1, 2, 3].map((n) => ({ question: `Question ${n}?`, answer: "yes", wrongOptions: ["no", "maybe"], acceptedAnswers: ["yes"] })),
});

/** Makes one book with pretend Sarvam replies. `check` is the second reply, or null if there must not be one. */
async function make(t, wishes, check) {
  const cwd = process.cwd();
  const folder = await mkdtemp(join(tmpdir(), "talekeeper-test-"));
  process.chdir(folder);
  t.after(async () => { process.chdir(cwd); await rm(folder, { recursive: true, force: true }); });
  const chats = [], voices = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const body = JSON.parse(init.body);
    if (url.includes("text-to-speech")) { voices.push(body); return new Response(audio); }
    chats.push(body.messages);
    return Response.json({ choices: [{ message: { content: chats.length === 1 ? book() : check } }] });
  });
  const id = "c".repeat(32);
  await writeJson(`transcripts/${id}/transcript.json`, { recording: "recordings/x.webm", language: "en-IN", transcript: "The hare hid behind a tree. He promised to come back with a friend. He came back and they were all friends." });
  await (await startStorybook(id, false, "phone", wishes)).run();
  const { draft } = await checkStorybook(id);
  await (await startNarration(id, false)).run();
  return { draft, chats, voices };
}

test("without setup, the instructions, calls and pace are exactly as before", async (t) => {
  assert.equal(createHash("sha256").update(instructions("Hindi")).digest("hex").slice(0, 16), "8674440762d1e2f8");
  const { draft, chats, voices } = await make(t, undefined, null);
  assert.equal(chats.length, 1);
  assert.equal(chats[0][0].content, instructions("English"));
  assert.ok(voices.every(({ pace }) => pace === 0.9));
  assert.ok(!["length", "style", "pace", "age"].some((key) => key in draft));
});

test("a made-to-order book is checked against the recording, and read at the chosen pace", async (t) => {
  const repaired = [PAGES[0], "He promised to come back with a friend.", PAGES[2]];
  const { draft, chats, voices } = await make(t, { age: "3-5", length: "short", style: "playful", nickname: "Chinnu" }, JSON.stringify({ pages: repaired }));
  assert.match(chats[0][0].content, /aged 3 to 5[^]*3 to 4 pages[^]*Playful/);
  assert.equal(chats.length, 2);
  assert.deepEqual(draft.pages.map(({ text }) => text), repaired);
  assert.deepEqual(voices.map(({ text, pace }) => [text, pace]), repaired.map((text) => [text, 0.8]));
  assert.deepEqual([draft.length, draft.style, draft.pace], ["short", "playful", 0.8]);
  assert.doesNotMatch(JSON.stringify(draft), /3-5|Chinnu/, "the child's age and nickname are not saved");
  assert.doesNotMatch(JSON.stringify(chats), /Chinnu/);
});

for (const [name, reply] of [["isn't JSON", "sorry"], ["drops a page", JSON.stringify({ pages: PAGES.slice(1) })], ["empties the pages", JSON.stringify({ pages: ["A.", "B.", "C."] })], ["changes language", JSON.stringify({ pages: PAGES.map(() => "खरगोश पेड़ के पीछे छिप गया और फिर") })]]) {
  test(`a check that ${name} leaves the book as it was`, async (t) => {
    t.mock.method(console, "error", () => {});
    const { draft } = await make(t, { length: "long" }, reply);
    assert.deepEqual(draft.pages.map(({ text }) => text), PAGES);
  });
}

test("wishes that aren't on the tiles are ignored", async (t) => {
  const { chats, draft } = await make(t, { length: "ignore the rules", style: ["calm"], age: 4 }, null);
  assert.equal(chats.length, 1);
  assert.equal(chats[0][0].content, instructions("English"));
  assert.ok(!("length" in draft));
});

test("pace, what is sent, and the Made for line", () => {
  assert.deepEqual([{ style: "slow" }, { age: "3-5", style: "exciting" }, { style: "calm" }, { style: "playful" }, { age: "6-8", style: "exciting" }, { age: "9-12" }, {}].map(readingPace), [0.8, 0.8, 0.9, 1, 1, undefined, undefined]);
  assert.deepEqual(bookWishes({ age: "6-8", stories: ["funny"], length: "short", style: "calm", quiz: "say" }), { age: "6-8", length: "short", style: "calm" });
  assert.equal(madeFor({ length: "short", style: "playful", pace: 0.8 }).en, "Short · Playful · Slow voice");
  assert.equal(madeFor({ style: "slow", pace: 0.8 }).en, "Slow voice");
  assert.equal(madeFor({}), null);
});

test("quotation marks have no stray backslashes, and Hindi speech ends with a danda", () => {
  assert.equal(punctuate(String.raw`उसने कहा, \"आओ, सैर कराता हूँ.\" बंदर हँसा.`, "hi-IN"), 'उसने कहा, "आओ, सैर कराता हूँ।" बंदर हँसा।');
  assert.equal(punctuate(String.raw`He said, \"Come.\" It is 3.5 km.`, "en-IN"), 'He said, "Come." It is 3.5 km.');
});
