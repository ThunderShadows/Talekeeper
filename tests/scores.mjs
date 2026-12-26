// Node 22.18+  node --test tests/scores.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { loadScores, parseScores, saveScore, starsFor, totalStars } from "../lib/scores.ts";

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
  assert.deepEqual(now().a, [{ measures: "remember", first: false, best: true }, { measures: "detail", first: false, best: true }], "the first try is kept");
  saveScore("b", answers(true, true));
  assert.equal(totalStars(now()), 8);
});

test("scores from before stars still count, and can't hide or lose anything", () => {
  phone();
  saved.set("talekeeper-quiz", '{"a":[3,3],"b":[2,3],"c":[0,3]}');
  assert.deepEqual(Object.values(now()).map(starsFor), [4, 4, 2]);
  saveScore("a", answers(false, true));
  assert.equal(starsFor(now().a), 4, "old stars are kept");
  assert.deepEqual(now().a.map(({ first }) => first), [false, true], "but the first real answers are remembered");
  saveScore("c", answers(true, true));
  assert.equal(starsFor(now().c), 4);
});

test("damaged data and blocked storage are not errors", () => {
  for (const bad of ["", "{", "null", "7", '{"a":3}', '{"a":[4,3]}', '{"a":["1",3]}', '{"a":[]}', '{"a":[null]}', '{"a":[{"best":1}]}']) assert.deepEqual(parseScores(bad), {}, bad);
  assert.deepEqual(Object.keys(parseScores('{"a":[9,3],"b":[1,3]}')), ["b"]);
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  saveScore("a", answers(true));
  assert.equal(loadScores(), "");
});
