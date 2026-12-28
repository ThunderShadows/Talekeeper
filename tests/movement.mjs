// Node 22.15+  node --experimental-transform-types --test tests/movement.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { decide, loadChoice, saveChoice, tooSlow, way } from "../lib/movement.ts";

const phone = { still: false, choice: null, slow: false };
test("the phone's reduced motion comes first, then a parent's choice, then what the phone needs", () => {
  assert.equal(decide(phone), "full");
  for (const need of [{ saveData: true }, { memory: 2 }, { slow: true }]) {
    assert.equal(decide({ ...phone, ...need }), "lite");
    assert.equal(decide({ ...phone, ...need, choice: "off" }), "full");
    assert.equal(decide({ ...phone, ...need, still: true, choice: "off" }), "still");
  }
  assert.equal(decide({ ...phone, memory: 8, choice: "on" }), "lite");
});

test("only frames that stay slow turn lite mode on", () => {
  const frames = (gap, count = 90) => Array(count).fill(gap);
  assert.equal(tooSlow(frames(16.7)), false);
  assert.equal(tooSlow(frames(8.3)), false);
  assert.equal(tooSlow([...frames(16.7), 900, 400]), false, "one long gap");
  assert.equal(tooSlow(frames(28)), true);
  assert.equal(tooSlow(frames(28, 10)), false, "too few to tell");
});

test("screens come from the side they are on", () => {
  assert.equal(way("/", "/#books"), 1);
  assert.equal(way("/parents", "/record"), -1);
  assert.equal(way("/#family", "/read/punyakoti"), 1);
  assert.equal(way("/read/punyakoti", "/#saved"), -1);
  assert.equal(way("/record", "/#home"), -1);
});

test("the choice still counts when the phone can't save it", () => {
  let full = true;
  const saved = new Map();
  globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => { if (full) throw new Error("QuotaExceededError"); saved.set(key, value); } };
  saveChoice("on");
  assert.equal(loadChoice(), "on");
  full = false;
  saveChoice("off");
  assert.equal(loadChoice(), "off");
  assert.equal(saved.size, 1);
  delete globalThis.localStorage;
});
