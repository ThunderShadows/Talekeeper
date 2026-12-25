// Node 22.15+  node --experimental-transform-types --test tests/spoken.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve: (name, context, next) => {
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    return next(/^\.\.?\/[^.]+$/.test(name) ? `${name}.ts` : name, context);
  },
});
const { spokenOption } = await import("../lib/spoken.ts");
const { ANSWERS_PER_DEVICE, countAnswer, dictate } = await import("../lib/dictate.ts");
const { quiz } = JSON.parse(await readFile(new URL("../seed/storybooks/sher-aur-khargosh/story.json", import.meta.url), "utf8"));

const goat = { question: "What did the goat eat?", options: ["Green grass", "A red apple", "The farmer's hat"], answerIndex: 0, acceptedAnswers: ["some grass"] };
const count = { question: "कितने हाथी आए?", options: ["दो हाथी", "तीन हाथी", "पाँच हाथी"], answerIndex: 1, acceptedAnswers: [] };
const swim = { question: "Why did the monkey stay?", options: ["He could not swim", "He was asleep", "He was hungry"], answerIndex: 0, acceptedAnswers: [] };
const fear = { question: "खरगोश कैसा था?", options: ["वह डरा नहीं", "वह सो गया", "वह रोया"], answerIndex: 0, acceptedAnswers: ["नहीं डरा"] };
const boat = { question: "What crossed the river?", options: ["Boat", "Goat", "Horse"], answerIndex: 0, acceptedAnswers: [] };

for (const [question, said, expected] of [
  [quiz[0], "एक गहरे कुएँ के पास।", 0],
  [quiz[0], "कुएं के पास", 0],
  [quiz[0], "उसने शेर को कुएँ के पास बुलाया था", 0],
  [quiz[0], "पहाड़ पर", 1],
  [quiz[0], "पेड़ के नीचे", 2],
  [quiz[1], "अपना चेहरा", 1],
  [quiz[1], "खरगोश का चेहरा", 2],
  [quiz[1], "मछली", 0],
  [quiz[2], "दयालू", 2],
  [quiz[2], "वह दुःखी हो गया", 1],
  [goat, "Um, the GRASS!", 0],
  [goat, "an apple", 1],
  [goat, "the farmers hat", 2],
  [boat, "goat", 1],
  [count, "3।", 1],
  [count, "5 हाथी आए", 2],
  [swim, "He could not swim.", 0],
  [swim, "very hungry", 2],
]) test(`"${said}" is option ${expected + 1}`, () => assert.equal(spokenOption(said, question), expected));

for (const [question, said] of [
  [quiz[0], ""],
  [quiz[0], "मुझे नहीं पता"],
  [quiz[0], "एक"],
  [quiz[0], "शेर को बुलाया था"],
  [quiz[0], "कुएँ के पास या पहाड़ पर"],
  [quiz[1], "चेहरा"],
  [quiz[0], "कुएँ या पहाड़"],
  [quiz[0], "कुएँ के पास नहीं"],
  [count, "2 या 3"],
  [swim, "he was"],
  [swim, "He could swim"],
  [swim, "he could swim, he was hungry"],
  [fear, "वह डरा"],
  [quiz[1], "का"],
  [quiz[2], "दयालु नहीं"],
  [quiz[2], "और भी"],
  [goat, "grass or apple"],
  [goat, "not the grass"],
  [goat, "it didn't eat grass"],
  [goat, "the goat"],
  [goat, "glass"],
  [goat, "the"],
]) test(`"${said}" is unclear, so it is never marked wrong`, () => assert.equal(spokenOption(said, question), null));

test("the clip goes to Dictate once, as form fields", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json({ text: "cleaned", transcript: "raw" }));
  assert.equal(await dictate(new Blob(["clip"]), "audio/webm", "od-IN"), "cleaned"); // Never the raw transcript.
  assert.equal(mock.mock.callCount(), 1);
  const [url, { body }] = mock.mock.calls[0].arguments;
  assert.equal(url, "https://api.sarvam.ai/v2/dictate");
  assert.deepEqual([body.get("model"), body.get("language_code"), body.get("file").name], ["dictate-v1-2026-11-05", "or-IN", "answer.webm"]);
});

test("one phone reaching its limit doesn't stop another", () => {
  for (let i = 0; i < ANSWERS_PER_DEVICE; i++) assert.ok(countAnswer("one"));
  assert.equal(countAnswer("one"), false);
  assert.ok(countAnswer("two"));
});
