// Node 22.18+  node --experimental-transform-types --test tests/swipe.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { follow, spring, turns } from "../lib/swipe.ts";

test("a page follows the finger, and stretches less where there is no page to turn to", () => {
  assert.equal(follow(-120, 300, true), -120);
  assert.ok(follow(-120, 300, false) < 0 && follow(-120, 300, false) > -60);
  assert.ok(Math.abs(follow(5000, 300, false)) < 75, "never past a quarter of the page");
});

test("a long pull or a quick flick turns the page, and a small or taken-back one doesn't", () => {
  assert.ok(turns(-110, 0, 300));
  assert.ok(turns(-40, -900, 300));
  assert.ok(!turns(-40, -100, 300));
  assert.ok(!turns(-15, -900, 300));
  assert.ok(!turns(-40, 900, 300), "flicked back");
});

test("the spring starts where the finger left it and comes to rest within a second", () => {
  for (const [from, speed] of [[260, -900], [-300, 0], [40, 5000], [-2, 0]]) {
    const path = spring(from, speed);
    assert.equal(path[0], from);
    assert.equal(path.at(-1), 0);
    assert.ok(path.length <= 60);
    assert.ok(path.every((x) => Math.abs(x) <= Math.max(Math.abs(from), 200)), "never far past the page");
  }
});
