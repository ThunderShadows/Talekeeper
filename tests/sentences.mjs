// Node 22.18+  node --test tests/sentences.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { sentenceAt, sentences } from "../lib/sentences.ts";

test("a page splits into sentences in each script, and no character is lost", () => {
  for (const [text, language, count] of [
    ["एक बंदर था। वह बोला, \"आओ!\" फिर हँसा।", "hi-IN", 3],
    ["ಒಂದು ಹಸು ಇತ್ತು. ಅದು ಹುಲ್ಲು ತಿಂದಿತು.", "kn-IN", 2],
    ["The lion slept. A mouse ran by!", "en-IN", 2],
    ["One line with no full stop", "en-IN", 1],
  ]) {
    const parts = sentences(text, language);
    assert.equal(parts.join(""), text);
    assert.equal(parts.length, count, text);
  }
});

test("the sentence being read follows how much of the sound has played", () => {
  const parts = ["aaaa", "bb", "cccc"];
  assert.deepEqual([0, 0.39, 0.41, 0.61, 1].map((share) => sentenceAt(parts, share)), [0, 0, 1, 2, 2]);
});
