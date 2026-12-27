// Node 22.15+  node --experimental-transform-types --test tests/personal.mjs
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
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
const { checkStorybook, fewerExclamations, instructions, parseStorybook, punctuate, startStorybook, wishesFor } = await import("../lib/storybook.ts");
const { storyCheck } = await import("../lib/check.ts");
const { startNarration } = await import("../lib/narrate.ts");
const { spokenOption } = await import("../lib/spoken.ts");
const { bookWishes, madeFor, readingPace } = await import("../lib/setup.ts");
const { writeJson } = await import("../lib/store.ts");
const audio = await readFile("seed/storybooks/sher-aur-khargosh/page-1.mp3");

const PAGES = ["The hare hid behind a tree.", "He promised to come back.", "He came back and they were friends."];
const QUIZ = [1, 2, 3].map((n) => ({ question: `Question ${n}?`, answer: "red", wrongOptions: ["blue", "green"], acceptedAnswers: ["the red one"] }));
const book = (pages = PAGES, quiz = QUIZ) => JSON.stringify({ title: "The Hare", pages: pages.map((text) => ({ text })), quiz });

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

test("without setup, the instructions, calls and pace only change on purpose", async (t) => {
  assert.equal(createHash("sha256").update(instructions("Hindi")).digest("hex").slice(0, 16), "2e7e68024538ba75");
  const { draft, chats, voices } = await make(t, undefined, null);
  assert.equal(chats.length, 1);
  assert.equal(chats[0][0].content, instructions("English"));
  assert.ok(voices.every(({ pace }) => pace === 0.9));
  assert.ok(!["length", "style", "pace", "age", "eventsChecked"].some((key) => key in draft));
});

test("a made-to-order book is checked against the recording, and read at the chosen pace", async (t) => {
  const repaired = [PAGES[0], "He promised to come back with a friend.", PAGES[2]];
  const { draft, chats, voices } = await make(t, { age: "3-5", length: "short", style: "playful", nickname: "Chinnu" }, book(repaired));
  assert.match(chats[0][0].content, /aged 3 to 5[^]*3 to 4 pages[^]*Playful/);
  assert.equal(chats.length, 2);
  assert.deepEqual(draft.pages.map(({ text }) => text), repaired);
  assert.deepEqual(voices.map(({ text, pace }) => [text, pace]), repaired.map((text) => [text, 0.8]));
  assert.deepEqual([draft.length, draft.style, draft.pace], ["short", "playful", 0.8]);
  assert.equal((await wishesFor("c".repeat(32))).eventsChecked, true);
  assert.doesNotMatch(JSON.stringify(draft), /3-5|Chinnu/, "the child's age and nickname are not saved");
  assert.doesNotMatch(JSON.stringify(chats), /Chinnu/);
});

test("when the check corrects a page, the quiz is corrected with it, for tapping and speaking", async (t) => {
  const pages = PAGES.with(0, "The hare hid behind a blue tree.");
  const { draft } = await make(t, { length: "short" }, book(pages, QUIZ.with(0, { question: "Which tree?", answer: "blue", wrongOptions: ["red", "green"], acceptedAnswers: ["the blue one"] })));
  assert.equal(draft.pages[0].text, pages[0]);
  const [question] = draft.quiz;
  assert.equal(question.options[question.answerIndex], "blue");
  assert.equal(spokenOption("the blue one", question), question.answerIndex);
  assert.equal(question.options[spokenOption("red", question)], "red");
  assert.notEqual(spokenOption("red", question), question.answerIndex);
});

test("a broken reply is never copied into the logs", async (t) => {
  const logged = [];
  for (const how of ["error", "warn", "log"]) t.mock.method(console, how, (...args) => logged.push(...args.map((arg) => (arg instanceof Error ? arg.stack : String(arg)))));
  await make(t, { length: "short" }, "PRIVATE_MARKER said the hare");
  assert.match(logged.join(" "), /Book not compared with the transcript: SyntaxError/);
  t.mock.method(globalThis, "fetch", async () => Response.json({ choices: [{ message: { content: "PRIVATE_MARKER" } }] }));
  const id = "d".repeat(32);
  await writeJson(`transcripts/${id}/transcript.json`, { recording: "recordings/y.webm", language: "en-IN", transcript: "one two three four five six seven eight nine ten eleven twelve thirteen" });
  await (await startStorybook(id, false, "phone")).run();
  assert.equal((await checkStorybook(id)).status, "failed");
  assert.match(logged.join(" "), /Storybook failed:/);
  assert.doesNotMatch(logged.join(" "), /PRIVATE/);
});

test("the reader can say how a book was made, and a missing or plain book says nothing", async (t) => {
  await make(t, { style: "exciting" }, book());
  assert.equal(madeFor(await wishesFor("c".repeat(32)))["en-IN"], "Exciting · Lively voice");
  assert.equal(await wishesFor("e".repeat(32)), null);
});

for (const [name, reply] of [["isn't JSON", "sorry"], ["breaks a question", book(PAGES, QUIZ.with(0, { ...QUIZ[0], wrongOptions: ["red", "blue"] }))], ["drops a page", book(PAGES.slice(1))], ["empties the pages", book(["A.", "B.", "C."])], ["changes language", book(PAGES.map(() => "खरगोश पेड़ के पीछे छिप गया और फिर"))]]) {
  test(`a check that ${name} leaves the book as it was, and not marked as checked`, async (t) => {
    t.mock.method(console, "error", () => {});
    const { draft } = await make(t, { length: "long" }, reply);
    assert.deepEqual(draft.pages.map(({ text }) => text), PAGES);
    assert.ok(!("eventsChecked" in draft));
  });
}

test("wishes that aren't on the tiles are ignored", async (t) => {
  const { chats, draft } = await make(t, { length: "ignore the rules", style: ["calm"], age: 4 }, null);
  assert.equal(chats.length, 1);
  assert.equal(chats[0][0].content, instructions("English"));
  assert.ok(!("length" in draft));
});

test("pace, what is sent, and the Made for line", () => {
  assert.deepEqual([{ style: "slow" }, { age: "3-5", style: "exciting" }, { style: "calm" }, { style: "playful" }, { age: "6-8", style: "exciting" }, { age: "9-12" }, {}].map(readingPace), [0.8, 0.8, 0.85, 1, 1.1, undefined, undefined]);
  assert.deepEqual(bookWishes({ age: "6-8", stories: ["funny"], length: "short", style: "calm", quiz: "say" }), { age: "6-8", length: "short", style: "calm" });
  assert.equal(madeFor({ length: "short", style: "playful", pace: 0.8 })["en-IN"], "Short · Playful · Slow voice");
  assert.equal(madeFor({ style: "slow", pace: 0.8 })["en-IN"], "Slow voice");
  assert.equal(madeFor({ length: "long", style: "exciting", pace: 1.1 })["en-IN"], "Long · Exciting · Lively voice");
  assert.equal(madeFor({ style: "calm", pace: 0.85 })["en-IN"], "Calm · Gentle voice");
  assert.equal(madeFor({}), null);
});

test("quotation marks have no stray backslashes, and Hindi speech ends with a danda", () => {
  assert.equal(punctuate(String.raw`उसने कहा, \"आओ, सैर कराता हूँ.\" बंदर हँसा.`, "hi-IN"), 'उसने कहा, "आओ, सैर कराता हूँ।" बंदर हँसा।');
  assert.equal(punctuate(String.raw`He said, \"Come.\" It is 3.5 km.`, "en-IN"), 'He said, "Come." It is 3.5 km.');
});

test("exciting pages keep two exclamation marks, calm pages none", () => {
  assert.equal(fewerExclamations("Run! Jump! Hide! Phew.", 2, "en-IN"), "Run! Jump! Hide. Phew.");
  assert.equal(fewerExclamations("भागो! कूदो!", 0, "hi-IN"), "भागो। कूदो।");
});

const HINDI = book(PAGES.map(() => "खरगोश पेड़ के पीछे छिप गया"));
const wrongLanguage = async () => {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const { total, steps, wrongLanguage: once, wrongLanguageTwice: twice } = JSON.parse(await readFile(`.data/usage/${day}.json`, "utf8"));
  return { total, steps: Object.values(steps), once, twice };
};

/** Starts one book, giving these replies in turn. A number moves the clock on by that many seconds first. */
async function replies(t, wishes, ...list) {
  const cwd = process.cwd();
  const folder = await mkdtemp(join(tmpdir(), "talekeeper-test-"));
  process.chdir(folder);
  t.after(async () => { process.chdir(cwd); await rm(folder, { recursive: true, force: true }); });
  const logged = [];
  for (const how of ["error", "warn", "log"]) t.mock.method(console, how, (...args) => logged.push(args.join(" ")));
  let calls = 0, late = 0;
  const now = Date.now;
  t.mock.method(Date, "now", () => now() + late);
  t.mock.method(globalThis, "fetch", async () => {
    const [content, seconds = 0] = [list[calls++]].flat();
    late += seconds * 1000;
    return Response.json({ choices: [{ message: { content } }] });
  });
  const id = "f".repeat(32);
  await writeJson(`transcripts/${id}/transcript.json`, { recording: "recordings/z.webm", language: "en-IN", transcript: "The hare hid behind a tree. He promised to come back. He came back and they were friends." });
  await (await startStorybook(id, false, "phone", wishes)).run();
  return { state: await checkStorybook(id), calls, logged: logged.join("\n") };
}

test("a book in the wrong language is tried once more, and counted", async (t) => {
  const { state, calls, logged } = await replies(t, undefined, HINDI, book());
  assert.equal(calls, 2);
  assert.deepEqual(state.draft.pages.map(({ text }) => text), PAGES);
  assert.deepEqual(await wrongLanguage(), { total: 1, steps: [1], once: 1, twice: undefined });
  assert.match(logged, /wrong language: f+ en-IN trying once more/);
  assert.doesNotMatch(logged, /खरगोश/);
});

test("a made-to-order book is still checked after a second try", async (t) => {
  const { state, calls } = await replies(t, { length: "short" }, HINDI, book(), book());
  assert.equal(calls, 3);
  assert.equal(state.status, "done");
});

test("two wrong languages show Try again, with no third call", async (t) => {
  const { state, calls } = await replies(t, undefined, HINDI, HINDI, book());
  assert.equal(calls, 2);
  assert.equal(state.status, "failed");
  assert.deepEqual(await wrongLanguage(), { total: 1, steps: [1], once: 1, twice: 1 });
});

test("there is no second try for other problems", async (t) => {
  assert.equal((await replies(t, undefined, book(PAGES.slice(1)), book())).calls, 1);
});

test("a second try is not started when it couldn't finish", async (t) => {
  const { state, calls } = await replies(t, { length: "short" }, [HINDI, 120], book());
  assert.equal(calls, 1);
  assert.equal(state.status, "failed");
});

test("quiz answers have no full stops, so none stands out", () => {
  const page = { text: "सियार नीला हो गया।" };
  const one = { question: "सियार ने क्या कहा.", answer: " वह राजा है। ", wrongOptions: ["वह सेवक है.", "वह कुत्ता है"], acceptedAnswers: ["नया राजा।", "राजा."] };
  const reply = (first) => JSON.stringify({ title: "नीला सियार", pages: [page, page, page], quiz: [first, one, one] });
  const [question] = parseStorybook(reply(one), "hi-IN").quiz;
  assert.equal(question.question, "सियार ने क्या कहा।");
  assert.equal(question.options[question.answerIndex], "वह राजा है");
  assert.deepEqual([...question.options].sort(), ["वह कुत्ता है", "वह राजा है", "वह सेवक है"].sort());
  assert.deepEqual(question.acceptedAnswers, ["नया राजा", "राजा"]);
  assert.throws(() => parseStorybook(reply({ ...one, wrongOptions: ["वह राजा है.", "वह कुत्ता है"] }), "hi-IN"), /3 different options/, "a full stop doesn't make two answers different");
});

test("a new book keeps 2 questions and what each measures", () => {
  const measured = (measures, i = 0) => ({ ...QUIZ[i], measures });
  const quiz = (...questions) => parseStorybook(book(PAGES, questions), "en-IN").quiz;
  assert.deepEqual(quiz(measured("remember"), measured("feeling", 1), QUIZ[2]).map((q) => q.measures), ["remember", "feeling"], "a third question is left out");
  assert.ok(!("measures" in quiz(measured("mood"), QUIZ[1])[0]), "an unknown kind is dropped, and the book is kept");
  assert.throws(() => quiz(QUIZ[0]), /number of questions/);
  assert.throws(() => parseStorybook(book(PAGES, QUIZ.slice(1)), "en-IN", 3), /number of questions/, "a translation can't lose one");
  assert.equal(parseStorybook(book(), "en-IN", 3).quiz.length, 3);
});

test("the story check asks 2 questions, in samples and in older books with 3", async () => {
  for (const id of await readdir("seed/storybooks")) {
    const { quiz } = JSON.parse(await readFile(`seed/storybooks/${id}/story.json`, "utf8"));
    const asked = storyCheck(id, quiz);
    assert.equal(new Set(asked.map(({ at }) => at)).size, 2, id);
    for (const { at, measures, question } of asked) {
      assert.equal(question, quiz[at].question);
      assert.ok(["remember", "detail", "feeling"].includes(measures), id);
    }
  }
  assert.deepEqual(storyCheck("old", QUIZ).map(({ at, measures }) => [at, measures]), [[0, undefined], [1, undefined]]);
  assert.deepEqual(storyCheck("none", []), []);
  assert.equal(storyCheck("constructor", QUIZ).length, 2);
});
