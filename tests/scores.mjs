// Node 22.18+  node --test tests/scores.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { loadScores, parseScores, saveScore, totalScore } from "../lib/scores.ts";

test("each story keeps its best score, and the total adds them up", () => {
  const saved = new Map();
  globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) };
  assert.deepEqual(totalScore(parseScores(loadScores())), { right: 0, questions: 0 });
  saveScore("a", 0, 3);
  assert.deepEqual(parseScores(loadScores()), { a: [0, 3] });
  saveScore("a", 2, 3);
  saveScore("a", 1, 3);
  saveScore("b", 3, 3);
  assert.deepEqual(parseScores(loadScores()), { a: [2, 3], b: [3, 3] });
  assert.deepEqual(totalScore(parseScores(loadScores())), { right: 5, questions: 6 });
});

test("damaged data and blocked storage are not errors", () => {
  for (const saved of ["", "{", "null", "7", '{"a":3}', '{"a":[4,3]}', '{"a":["1",3]}']) assert.deepEqual(parseScores(saved), {});
  assert.deepEqual(parseScores('{"a":[9,3],"b":[1,3]}'), { b: [1, 3] });
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  saveScore("a", 1, 3);
  assert.equal(loadScores(), "");
});
