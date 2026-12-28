// Node 22.18+  node --test tests/scores.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { celebrate, pieces } from "../lib/celebrate.ts";
import { loadScores, parseScores, saveScore, totalStars } from "../lib/scores.ts";

const saved = new Map();
const phone = () => { saved.clear(); globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) }; };
const answers = (...right) => right.map((one, i) => ({ right: one, measures: ["remember", "detail"][i] }));
const now = () => parseScores(loadScores());

test("2 stars for right, 1 for trying, and each story counts once", () => {
  phone();
  assert.equal(totalStars(now()), 0);
  saveScore("a", answers(false, false));
  assert.equal(totalStars(now()), 2, "trying earns stars");
  saveScore("a", answers(true, false));
  assert.equal(totalStars(now()), 3);
  saveScore("a", answers(false, true));
  assert.equal(totalStars(now()), 4, "the best answer to each question counts");
  saveScore("a", answers(false, false));
  assert.equal(totalStars(now()), 4, "playing again never lowers or adds up");
  assert.deepEqual(now().a.asked, [{ measures: "remember", first: false, best: true }, { measures: "detail", first: false, best: true }], "the first try is kept");
  saveScore("b", answers(true, true));
  assert.equal(totalStars(now()), 8);
});

test("scores from before stars are a floor, and never pay for a question twice", () => {
  const old = '{"a":[1,3],"b":[0,3],"c":[3,3]}';
  phone();
  saved.set("talekeeper-quiz", old);
  assert.equal(totalStars(now()), 3 + 2 + 4);
  // One right before and one right now is still one right, whichever question it is.
  for (const answered of [answers(true, false), answers(false, true)]) {
    phone();
    saved.set("talekeeper-quiz", old);
    saveScore("a", answered);
    assert.equal(totalStars(now()), 9);
    assert.deepEqual(now().a.asked.map(({ first }) => first), answered.map(({ right }) => right), "only real answers are kept");
    saveScore("a", answered.map((one) => ({ ...one, right: !one.right })));
    assert.equal(totalStars(now()), 10, "both have now been right");
  }
  saveScore("c", answers(false, false));
  assert.equal(totalStars(now()), 10, "old stars are never lost");
  saveScore("b", answers(true, true));
  assert.equal(totalStars(now()), 12, "an old low score can't hide a better one");
});

test("the first try is kept for questions that don't say what they measure", () => {
  phone();
  saveScore("old", [{ right: false }, { right: false }]);
  saveScore("old", [{ right: true }, { right: true }]);
  assert.deepEqual(now().old.asked, [{ first: false, best: true }, { first: false, best: true }]);
});

test("damaged data and blocked storage are not errors", () => {
  for (const bad of ["", "{", "null", "7", '{"a":3}', '{"a":[4,3]}', '{"a":["1",3]}', '{"a":[]}', '{"a":[null]}', '{"a":[{"best":1}]}', '{"a":{}}', '{"a":{"asked":[]}}', '{"a":{"asked":[{"first":1}]}}']) assert.deepEqual(parseScores(bad), {}, bad);
  assert.deepEqual(Object.keys(parseScores('{"a":[9,3],"b":[1,3]}')), ["b"]);
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  saveScore("a", answers(true));
  assert.equal(loadScores(), "");
});

test("confetti stays small, and smaller in lite mode", () => {
  assert.ok(pieces(false) <= 64);
  assert.ok(pieces(true) <= 14);
});

test("a phone that asks for less motion gets no confetti", () => {
  globalThis.matchMedia = () => ({ matches: true });
  const from = { getBoundingClientRect: () => assert.fail("confetti was started") };
  celebrate(from)();
  delete globalThis.matchMedia;
});

test("rewards only move and fade, so phones stay smooth", async () => {
  const css = await readFile(new URL("../app/read/[id]/rewards.module.css", import.meta.url), "utf8");
  for (const [, frames] of css.matchAll(/@keyframes \w+ \{(.*)\}/g)) {
    for (const [, property] of frames.matchAll(/([a-z-]+):/g)) assert.ok(["transform", "opacity"].includes(property), property);
  }
  assert.ok(!css.includes("infinite"));
});
