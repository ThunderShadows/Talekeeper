// node --experimental-transform-types --test tests/silence.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { isSilent, silentClip } from "../lib/silence.ts";

const rate = 16_000;
const tone = (loudness, from = 0, to = rate * 2) =>
  Float32Array.from({ length: rate * 2 }, (_, i) => (i >= from && i < to ? loudness * Math.SQRT2 * Math.sin(i / 5) : 0));

test("silence, or nothing at all, is silent", () => {
  assert.equal(isSilent(new Float32Array(rate * 2), rate), true);
  assert.equal(isSilent(new Float32Array(0), rate), true);
  assert.equal(isSilent(tone(0.0003), rate), true);
});

test("quiet speech and a single short word are not silent", () => {
  assert.equal(isSilent(tone(0.003), rate), false);
  assert.equal(isSilent(tone(0.01, rate, rate + rate / 5), rate), false);
});

test("a word at the very end is heard", () => {
  assert.equal(isSilent(tone(0.05, rate * 2 - 500), rate), false);
});

test("a clip that can't be read counts as sound", async () => {
  assert.equal(await silentClip(new Blob(["not audio"])), false);
});
