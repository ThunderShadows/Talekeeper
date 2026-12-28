// Node 22.15+  node --experimental-transform-types --test tests/translate.mjs
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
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

const sample = "sher-aur-khargosh";
const seed = await readFile(`seed/storybooks/${sample}/story.json`, "utf8");
const audio = await readFile(`seed/storybooks/${sample}/page-1.mp3`);
const start = process.cwd();
const dir = await mkdtemp(join(tmpdir(), "talekeeper-test-"));
await mkdir(join(dir, "seed/storybooks"), { recursive: true });
await cp(`seed/storybooks/${sample}`, join(dir, `seed/storybooks/${sample}`), { recursive: true });
// Samples are found from the folder the app starts in, which is read when the module loads.
process.chdir(dir);
process.env.NODE_ENV = "development";
process.env.SARVAM_API_KEY = "offline-only";
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.BLOB_STORE_ID;
const { changes, checkTranslation, otherLanguages, parts, startTranslation, translationId, keepGood: keepGoodPages } = await import(join(start, "lib/translate.ts"));
const { TRANSLATIONS_PER_DAY } = await import(join(start, "lib/limits.ts"));
const { findStory } = await import(join(start, "lib/saved.ts"));
const { writeJson } = await import(join(start, "lib/store.ts"));
test.after(async () => { process.chdir(start); await rm(dir, { recursive: true, force: true }); });

const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const usage = async () => JSON.parse(await readFile(`.data/usage/${day}.json`, "utf8"));

const quiz = [1, 2, 3].map((n) => ({ question: `ಪ್ರಶ್ನೆ ${n}`, answer: "ಸರಿ", wrongOptions: ["ತಪ್ಪು", "ಬೇರೆ"], acceptedAnswers: ["ಸರಿಯಾದ"] }));
function sarvam(t, { quizReply = quiz, edit = (words) => words, narration = () => new Response(audio), machine = () => "ಒಂದು ಕಥೆ." } = {}) {
  const calls = [];
  t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ path: new URL(url).pathname, body });
    if (url.endsWith("/translate")) return Response.json({ translated_text: machine(body) });
    if (body.messages?.[0].content.includes("editor")) {
      const book = JSON.parse(body.messages[1].content.match(/<book>\n(.*)\n<\/book>/s)[1]);
      const { title, pages } = edit({ title: book.title.translation, pages: book.pages.map((page) => page.translation) });
      return Response.json({ usage: { completion_tokens: 500 }, choices: [{ message: { content: JSON.stringify({ title, pages: pages.map((text, i) => ({ page: i + 1, text })) }) } }] });
    }
    if (url.endsWith("/chat/completions")) return Response.json({ choices: [{ message: { content: JSON.stringify({ quiz: quizReply }) } }] });
    return narration(calls);
  });
  return { calls, count: (part) => calls.filter(({ path }) => path.includes(part)).length };
}

test("a translation is made once, then reused", async (t) => {
  const { calls, count } = sarvam(t);
  const original = JSON.parse(seed);
  const both = await Promise.all([startTranslation(sample, "kn-IN", false), startTranslation(sample, "kn-IN", false)]);
  assert.equal((await usage()).translations, 1, "and use up one of the day's translations");
  const runs = both.filter((one) => one.run);
  assert.equal(runs.length, 1, "two phones asking together must start one translation");
  assert.deepEqual(await checkTranslation(sample, "kn-IN"), { status: "working", step: "translating" });
  await runs[0].run();
  const done = await checkTranslation(sample, "kn-IN");
  assert.equal(done.status, "done");
  assert.equal(done.story.pages.length, original.pages.length);
  assert.equal(done.story.language, "kn-IN");
  for (const question of done.story.quiz) {
    assert.equal(new Set(question.options).size, 3);
    assert.equal(question.options[question.answerIndex], "ಸರಿ");
  }
  assert.equal(count("/translate"), original.pages.length + 1);
  assert.ok(calls.filter(({ path }) => path === "/translate").every(({ body }) => body.model === "mayura:v1" && body.mode === "formal" && body.source_language_code === "hi-IN" && body.target_language_code === "kn-IN"));
  const spent = calls.length;
  assert.deepEqual((await startTranslation(sample, "kn-IN", true)).reply, done);
  assert.equal(calls.length, spent, "opening it again must cost nothing");

  const saved = await findStory(translationId(sample, "kn-IN"));
  assert.equal(saved.translationOf, sample);
  assert.equal(saved.sample, true, "a translated sample must keep its sample label");
  assert.ok(saved.source.generatedWith.includes("mayura:v1"));
  assert.deepEqual(otherLanguages(saved), [], "a translation can't be translated again");
});

test("sarvam-105b corrects each new translation once, before it is narrated", async (t) => {
  const { calls, count } = sarvam(t, { edit: ({ title, pages }) => ({ title, pages: pages.with(1, "ಒಂದು ಹೊಸ ಕಥೆ.") }) });
  const id = "1".repeat(32);
  await writeJson(`stories/${id}.json`, { ...JSON.parse(seed), id, sample: false });
  await (await startTranslation(id, "kn-IN", false)).run();
  const saved = await findStory(translationId(id, "kn-IN"));
  assert.deepEqual(saved.review, { model: "sarvam-105b", done: true, tokens: 500, changes: [{ where: "2", before: "ಒಂದು ಕಥೆ.", after: "ಒಂದು ಹೊಸ ಕಥೆ." }] });
  assert.equal(saved.pages[1].text, "ಒಂದು ಹೊಸ ಕಥೆ.");
  assert.ok(calls.some(({ path, body }) => path.includes("text-to-speech") && body.text === "ಒಂದು ಹೊಸ ಕಥೆ."));
  assert.equal(count("/chat/completions"), 2, "one review and one quiz");
  assert.ok(calls.filter(({ path }) => path.includes("/chat/")).every(({ body }) => body.model === "sarvam-105b" && body.max_tokens * 25 / 1e6 < 0.9), "must stay under 1 credit");
  await startTranslation(id, "kn-IN", true);
  assert.equal(count("/chat/completions"), 2, "opening it again must not review it again");
});

test("a family book made with a lively voice keeps it in another language", async (t) => {
  const { calls } = sarvam(t);
  const id = "9".repeat(32);
  const story = JSON.parse(seed);
  await writeJson(`stories/${id}.json`, { ...story, id, sample: false });
  await writeJson(`storybooks/${id}/state.json`, { status: "done" });
  await writeJson(`storybooks/${id}/draft.json`, { ...story, id, transcript: "", style: "exciting", pace: 1.1 });
  await (await startTranslation(id, "kn-IN", false)).run();
  assert.equal((await checkTranslation(id, "kn-IN")).status, "done");
  const paces = calls.filter(({ path }) => path.includes("text-to-speech")).map(({ body }) => body.pace);
  assert.ok(paces.length > 0 && paces.every((pace) => pace === 1.1), String(paces));
});

test("a page that loses a sentence keeps Mayura's words in the saved book and the narration", async (t) => {
  const { calls } = sarvam(t, { edit: ({ title, pages }) => ({ title, pages: pages.with(0, "ಹುಲಿ ಹಿಂತಿರುಗಿ ಬಂತು.").with(1, "ಒಂದು ಹೊಸ ಕಥೆ.") }) });
  const id = "3".repeat(32);
  const story = JSON.parse(seed);
  await writeJson(`stories/${id}.json`, { ...story, id, sample: false });
  const answer = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url.endsWith("/translate") && JSON.parse(init.body).input === story.pages[0].text) return Response.json({ translated_text: "ಹುಲಿ ಹಿಂತಿರುಗಿ ಬಂತು. ಆಕೆ ಹಾಲು ಕೊಟ್ಟಳು." });
    return answer(url, init);
  });
  await (await startTranslation(id, "kn-IN", false)).run();
  const saved = await findStory(translationId(id, "kn-IN"));
  assert.equal(saved.pages[0].text, "ಹುಲಿ ಹಿಂತಿರುಗಿ ಬಂತು. ಆಕೆ ಹಾಲು ಕೊಟ್ಟಳು.");
  assert.equal(saved.pages[1].text, "ಒಂದು ಹೊಸ ಕಥೆ.", "corrections on other pages stay");
  assert.ok(calls.some(({ path, body }) => path.includes("text-to-speech") && body.text === saved.pages[0].text));
});

test("a review that drops a page is ignored, and Mayura's words are kept", async (t) => {
  sarvam(t, { edit: ({ title, pages }) => ({ title, pages: pages.slice(1) }) });
  const id = "2".repeat(32);
  await writeJson(`stories/${id}.json`, { ...JSON.parse(seed), id, sample: false });
  await (await startTranslation(id, "kn-IN", false)).run();
  const saved = await findStory(translationId(id, "kn-IN"));
  assert.equal(saved.review.done, false);
  assert.ok(saved.pages.every(({ text }) => text === "ಒಂದು ಕಥೆ."));
});

test("a corrected page that is damaged is thrown out", () => {
  const keepGood = (pages, before, originals = before) => keepGoodPages(pages, before, originals);
  const before = ["The tigre agreed. She fed it.", "She returned to the tiger."];
  assert.deepEqual(keepGood(["She came back. She asked the cows.", "She came back."], before), before);
  assert.deepEqual(keepGood(["The tiger agreed. She fed it.", "She came back."], before), ["The tiger agreed. She fed it.", "She came back."]);
  assert.deepEqual(keepGood(["மனம் ಕரைந்தது."], ["மனம் கரைந்தது."]), ["மனம் கரைந்தது."], "a letter from another script is refused");
  const long = ["The tiger agreed. She fed her calf. The cows listened.", "She returned to the tiger. His heart melted. He let her go."];
  assert.deepEqual(keepGood([long[1], long[0]], long), long, "swapped pages are refused");
  assert.deepEqual(keepGood(["The tiger agreed.", long[1]], long), long, "a page that lost two sentences is refused");
  assert.deepEqual(keepGood(["Run! He ran.", "Run! He hid."], ["Run! He run.", "Run! He hide."]), ["Run! He ran.", "Run! He hid."], "a line the story repeats is fine");
  assert.deepEqual(keepGood(["The tiger agreed. She fed her calf.", long[1]], long), long, "a page that lost one sentence is refused");
  assert.deepEqual(keepGood(["The tiger agreed. The tiger agreed. The cows listened.", long[1]], long), long, "a page that repeats itself is refused");
  assert.deepEqual(keepGood(["Run! Run! He hid."], ["Run! Run! He hide."]), ["Run! Run! He hid."], "a refrain is fine");
  assert.deepEqual(keepGood(["She fed her calf and left."], ["She fed calf. She left."], ["She fed her calf and left."]), ["She fed her calf and left."], "joining what Mayura split is fine");
});

test("a committed sample translation opens without storage, credits or the daily limit", async (t) => {
  const { calls } = sarvam(t);
  const id = translationId(sample, "ml-IN");
  await mkdir("seed/translations", { recursive: true });
  await writeFile(`seed/translations/${id}.json`, JSON.stringify({ ...JSON.parse(seed), id, language: "ml-IN", translationOf: sample }));
  const { reply, run } = await startTranslation(sample, "ml-IN", false);
  assert.equal(run, undefined);
  assert.equal(reply.status, "done");
  assert.equal((await findStory(id)).language, "ml-IN", "spoken answers must find it");
  assert.equal(calls.length, 0);
});

test("the change list is short", () => {
  const before = { title: "A", pages: ["One. Two. Three.", "Four.", "Five. Six."] };
  assert.deepEqual(changes(before, before), []);
  assert.deepEqual(changes(before, { title: "B", pages: ["One. 2. Three.", "Four.", "Five and six."] }), [
    { where: "title", before: "A", after: "B" },
    { where: "1", before: "Two.", after: "2." },
    { where: "3", before: "Five. Six.", after: "Five and six." },
  ]);
});

test("a retry after failed narration doesn't pay for the words again", async (t) => {
  let broken = true;
  const { count } = sarvam(t, { narration: () => (broken ? new Response(null, { status: 402 }) : new Response(audio)) });
  await (await startTranslation(sample, "en-IN", false)).run();
  assert.equal((await checkTranslation(sample, "en-IN")).status, "failed", "Kannada words must be refused in an English book");
  assert.equal(count("text-to-speech"), 0, "a rejected translation must not be narrated");

  const id = "b".repeat(32);
  await writeJson(`stories/${id}.json`, { ...JSON.parse(seed), id, sample: false });
  await (await startTranslation(id, "kn-IN", false)).run();
  assert.deepEqual(await checkTranslation(id, "kn-IN"), { status: "failed", problem: "credits" });
  assert.equal((await startTranslation(id, "kn-IN", false)).run, undefined, "a failure is only tried again when asked");
  const words = count("/translate");
  broken = false;
  await (await startTranslation(id, "kn-IN", true)).run();
  assert.equal((await checkTranslation(id, "kn-IN")).status, "done");
  assert.equal(count("/translate"), words);
});

test("an old unfinished translation is made again, because its sound may be cleared", async (t) => {
  const { count } = sarvam(t, { narration: () => new Response(null, { status: 402 }) });
  const id = "f".repeat(32);
  await writeJson(`stories/${id}.json`, { ...JSON.parse(seed), id, sample: false });
  await (await startTranslation(id, "kn-IN", false)).run();
  const draft = `storybooks/${translationId(id, "kn-IN")}/draft.json`;
  await writeJson(draft, { ...JSON.parse(await readFile(`.data/${draft}`, "utf8")), createdAt: new Date(Date.now() - 25 * 3600_000).toISOString() });
  const [words, used] = [count("/translate"), (await usage()).translations];
  await (await startTranslation(id, "kn-IN", true)).run();
  assert.equal(count("/translate"), words * 2);
  assert.equal((await usage()).translations, used + 1);
});

test("only offered languages and real stories are accepted, and quiz options must differ", async (t) => {
  const { calls } = sarvam(t, { quizReply: quiz.map((q) => ({ ...q, wrongOptions: ["ಸರಿ", "ಬೇರೆ"] })) });
  assert.equal(otherLanguages(JSON.parse(seed)).length, 22);
  for (const [id, language] of [[sample, "hi-IN"], [sample, "xx"], ["nobody", "kn-IN"], ["c".repeat(32), "kn-IN"]]) assert.equal(await startTranslation(id, language, false), null);
  assert.equal(calls.length, 0);
  const id = "d".repeat(32);
  await writeJson(`stories/${id}.json`, { ...JSON.parse(seed), id, sample: false });
  await (await startTranslation(id, "kn-IN", false)).run();
  assert.deepEqual(await checkTranslation(id, "kn-IN"), { status: "failed", problem: "failed" });
});

test("the daily limit stops new translations before any spending", async (t) => {
  const { calls } = sarvam(t);
  await writeJson(`usage/${day}.json`, { total: 2, devices: {}, steps: {}, translations: TRANSLATIONS_PER_DAY - 1 });
  const id = "e".repeat(32);
  await writeJson(`stories/${id}.json`, { ...JSON.parse(seed), id, sample: false });
  assert.ok((await startTranslation(id, "ta-IN", false)).run);
  assert.deepEqual((await startTranslation(id, "te-IN", false)).reply, { status: "failed", problem: "day-limit" });
  assert.equal(calls.length, 0);
  assert.equal((await usage()).total, 2, "translations must not use up new stories");
  await writeJson(`usage/${day}.json`, { total: 0, devices: {}, steps: {} });
  assert.ok((await startTranslation(id, "te-IN", false)).run, "a refused translation can start the next day");
});

test("long pages are split between sentences", () => {
  const text = "पहला वाक्य है। दूसरा वाक्य है! तीसरा?";
  assert.deepEqual(parts(text), [text]);
  assert.deepEqual(parts(text, 16), ["पहला वाक्य है।", "दूसरा वाक्य है!", "तीसरा?"]);
  assert.ok(parts("क".repeat(2500)).every((part) => part.length <= 1000));
  assert.equal(parts("क".repeat(2500)).join("").length, 2500);
});

/** Different words for every request, so nothing looks repeated. */
const unlike = (word, stop) => { let n = 0; return () => `${word}${"কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহ"[n++ % 32]}${stop}`; };

test("Sarvam Translate does the languages Mayura doesn't know, and a book without a voice is still finished", async (t) => {
  const line = unlike("গল্প ", "।");
  // The quiz goes as numbered lines, and the numbers can come back in the language's own digits.
  const { calls, count } = sarvam(t, { machine: ({ input }) => input.split("\n").map((_, i) => (i ? `${"০১২৩"[i]}. ${line()}` : line())).join("\n"), quizReply: [] });
  t.mock.method(console, "warn", () => {});
  const id = "f".repeat(32);
  await writeJson(`stories/${id}.json`, { ...JSON.parse(seed), id, sample: false });
  await (await startTranslation(id, "as-IN", false)).run();
  const done = await checkTranslation(id, "as-IN");
  assert.equal(done.status, "done");
  assert.ok(done.story.pages.every((page) => page.text && page.audio === ""), "no sound, and no error");
  assert.equal(count("text-to-speech"), 0, "nothing is paid to a voice that doesn't exist");
  const asked = calls.filter(({ path }) => path === "/translate").map(({ body }) => [body.model, body.source_language_code, body.target_language_code].join());
  const toAssamese = asked.filter((one) => one.endsWith("as-IN"));
  assert.ok(asked.filter((one) => !toAssamese.includes(one)).every((one) => one === "mayura:v1,hi-IN,en-IN"), "the Hindi story goes through English");
  assert.ok(toAssamese.includes("sarvam-translate:v1,en-IN,as-IN") && toAssamese.every((one) => one.startsWith("sarvam-translate:v1")));
  assert.ok(done.story.quiz.every(({ options }) => new Set(options).size === 3), "105B's quiz was unusable, so Sarvam Translate wrote it");
});

test("a translation that loops is refused, and Manipuri goes one sentence at a time", async (t) => {
  const { calls } = sarvam(t, { machine: () => "ꯑꯃ ꯂꯩ꯫ ".repeat(5) });
  const id = "9".repeat(32);
  await writeJson(`stories/${id}.json`, { ...JSON.parse(seed), id, sample: false });
  await (await startTranslation(id, "mni-IN", false)).run();
  assert.deepEqual(await checkTranslation(id, "mni-IN"), { status: "failed", problem: "failed" });
  assert.ok(calls.filter(({ path, body: body_ }) => path === "/translate" && body_.target_language_code === "mni-IN").every(({ body }) => parts(body.input, 1000).length === 1 && (body.input.match(/[।!?]/g) ?? []).length <= 1));
});

test("a quiz option is never translated alone, and a long, missing or reordered one is refused", async (t) => {
  await writeJson(`usage/${day}.json`, { total: 0, devices: {}, steps: {}, translations: 0 });
  t.mock.method(console, "warn", () => {});
  const line = unlike("গল্প ", "।");
  const numbers = (swap) => (option, i) => `${swap[i - 1]}. ${option.slice(3)}`;
  const only = (change) => (option, i) => (i === 2 ? change(option) : option);
  for (const [mark, change] of [
    ["1", only((option) => option + "খবৰ ".repeat(40))], ["2", only(() => "")],
    ["3", numbers([2, 1, 3])], ["4", numbers([1, 1, 3])], ["5", numbers(["২", "১", "৩"])], ["6", only((option) => option.slice(3))],
  ]) {
    const { calls } = sarvam(t, { quizReply: [], machine: ({ input }) => input.split("\n").map((_, i) => (i === 0 ? line() : change(`${i}. ${line()}`, i))).join("\n") });
    const story = { ...JSON.parse(seed), id: mark.repeat(32), sample: false };
    await writeJson(`stories/${story.id}.json`, story);
    await (await startTranslation(story.id, "as-IN", false)).run();
    assert.deepEqual(await checkTranslation(story.id, "as-IN"), { status: "failed", problem: "failed" });
    const alone = story.quiz.flatMap(({ options }) => options);
    assert.ok(calls.filter(({ path }) => path === "/translate").every(({ body }) => !alone.includes(body.input)));
  }
});

test("digits of every script Sarvam writes are read, and a very long Manipuri sentence is split", async (t) => {
  await writeJson(`usage/${day}.json`, { total: 0, devices: {}, steps: {}, translations: 0 });
  for (const digits of ["123", "১২৩", "१२३", "۱۲۳", "꯱꯲꯳", "᱑᱒᱓"]) {
    const line = unlike("গল্প ", "।");
    const { count } = sarvam(t, { quizReply: [], machine: ({ input }) => input.split("\n").map((_, i) => (i ? `${digits[i - 1]}. 5 ${line()}` : line())).join("\n") });
    const story = { ...JSON.parse(seed), id: digits.codePointAt(0).toString(16).padStart(32, "a"), sample: false };
    await writeJson(`stories/${story.id}.json`, story);
    await (await startTranslation(story.id, "as-IN", false)).run();
    assert.equal((await checkTranslation(story.id, "as-IN")).status, "done", digits);
    assert.equal(count("text-to-speech"), 0);
  }
  const { calls } = sarvam(t, { machine: () => "ꯑꯃ꯫" });
  const story = { ...JSON.parse(seed), id: "8".repeat(32), sample: false };
  story.pages = [{ ...story.pages[0], text: `${"बहुत लंबी कहानी ".repeat(300)}।` }];
  await writeJson(`stories/${story.id}.json`, story);
  await (await startTranslation(story.id, "mni-IN", false)).run();
  const sent = calls.filter(({ path }) => path === "/translate").map(({ body }) => body.input.length);
  assert.ok(sent.length > 3 && Math.max(...sent) <= 2000, String(Math.max(...sent)));
});

test("a made-up or wrong-script sentence gets one more try, and a long invented one is refused", async (t) => {
  await writeJson(`usage/${day}.json`, { total: 0, devices: {}, steps: {}, translations: 0 });
  t.mock.method(console, "warn", () => {});
  const story = { ...JSON.parse(seed), language: "en-IN", title: "The hare.", pages: ["The hare ran home. The lion slept.", "It rained.", "They met.", "All was well."].map((text) => ({ text, audio: "" })), sample: false };
  const line = unlike("গল্প ", "।");
  const numbered = ({ input }) => input.split("\n").map((_, i) => (i ? `${i}. ${line()}` : line())).join("\n");
  for (const [digit, first, again, status] of [
    ["b", () => "यह दूसरी लिपि है।", line, "done"],
    ["c", () => "यह दूसरी लिपि है।", () => "यह भी।", "failed"],
    ["d", () => Array.from({ length: 40 }, line).join(" "), () => Array.from({ length: 40 }, line).join(" "), "failed"], // Long, but nothing repeats.
  ]) {
    const { calls } = sarvam(t, { quizReply: [], machine: (body) => (body.input.includes("\n") ? numbered(body) : body.input.startsWith("The lion") ? (body.input.endsWith(".") ? first() : again()) : line()) });
    const id = `${digit}1`.repeat(16);
    await writeJson(`stories/${id}.json`, { ...story, id });
    await (await startTranslation(id, "as-IN", false)).run();
    assert.equal((await checkTranslation(id, "as-IN")).status, status, digit);
    assert.deepEqual(calls.filter(({ body }) => body.input?.startsWith("The lion")).map(({ body }) => body.input), ["The lion slept.", "The lion slept"]);
  }
});

test("at most four translations go at once, and a refused one waits and tries again", async (t) => {
  await writeJson(`usage/${day}.json`, { total: 0, devices: {}, steps: {}, translations: 0 });
  t.mock.method(console, "error", () => {});
  let now = 0, most = 0, refused = 0;
  const line = unlike("গল্প ", "।");
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const body = JSON.parse(init.body);
    if (!url.endsWith("/translate")) return Response.json({ choices: [{ message: { content: "{}" } }] });
    most = Math.max(most, ++now);
    await new Promise((resolve) => setTimeout(resolve, 5));
    now--;
    if (!refused++) return new Response("slow down", { status: 429 });
    return Response.json({ translated_text: body.input.split("\n").map((_, i) => (i ? `${i}. ${line()}` : line())).join("\n") });
  });
  const id = "e1".repeat(16);
  await writeJson(`stories/${id}.json`, { ...JSON.parse(seed), id, language: "en-IN", sample: false });
  await (await startTranslation(id, "as-IN", false)).run();
  assert.equal((await checkTranslation(id, "as-IN")).status, "done");
  assert.equal(most, 4);
});

test("once one translation fails, nothing more is sent for that book, and the next book still works", async (t) => {
  await writeJson(`usage/${day}.json`, { total: 0, devices: {}, steps: {}, translations: 0 });
  t.mock.method(console, "error", () => {});
  t.mock.method(console, "warn", () => {});
  const line = unlike("গল্প ", "।");
  const story = { ...JSON.parse(seed), language: "en-IN", sample: false };
  for (const [digit, broken, most] of [
    ["2", () => new Response("no", { status: 400 }), 4],
    ["3", () => Response.json({ translated_text: "यह दूसरी लिपि है।" }), 10], // A few more go out side by side before the second try is answered.
  ]) {
    let sent = 0;
    t.mock.method(globalThis, "fetch", async (url) => {
      if (!url.endsWith("/translate")) return Response.json({ choices: [{ message: { content: "{}" } }] });
      const first = !sent++;
      await new Promise((resolve) => setTimeout(resolve, first ? 1 : 30));
      return broken();
    });
    const id = `f${digit}`.repeat(16);
    await writeJson(`stories/${id}.json`, { ...story, id });
    await (await startTranslation(id, "as-IN", false)).run();
    await new Promise((resolve) => setTimeout(resolve, 150));
    assert.equal((await checkTranslation(id, "as-IN")).status, "failed");
    assert.ok(sent <= most, `${sent} sent`);
  }
  sarvam(t, { quizReply: [], machine: ({ input }) => input.split("\n").map((_, i) => (i ? `${i}. ${line()}` : line())).join("\n") });
  const id = "f4".repeat(16);
  await writeJson(`stories/${id}.json`, { ...story, id });
  await (await startTranslation(id, "as-IN", false)).run();
  assert.equal((await checkTranslation(id, "as-IN")).status, "done");
});
