// Node 22.15+  node --experimental-transform-types --test tests/sarvam.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve: (name, context, next) => next(name === "server-only" ? "next/dist/compiled/server-only/empty.js" : name, context),
});
const { sarvam } = await import("../lib/sarvam.ts");

/** Answers each call with the next reply, then checks the result and how many calls were made. */
async function run(t, replies) {
  const mock = t.mock.method(globalThis, "fetch", async () => {
    const [status, retryAfter] = replies[Math.min(mock.mock.callCount(), replies.length - 1)];
    return new Response("{}", { status, headers: retryAfter === undefined ? {} : { "Retry-After": retryAfter } });
  });
  const started = Date.now();
  const problem = await sarvam("/test").then(() => null, (error) => error.problem);
  return { problem, calls: mock.mock.callCount(), waited: Date.now() - started };
}

test("a 429 waits as long as Sarvam asks, then tries once more", async (t) => {
  const { problem, calls, waited } = await run(t, [[429, "1"], [200]]);
  assert.deepEqual([problem, calls], [null, 2]);
  assert.ok(waited >= 990, `waited ${waited} ms`);
});

test("a second 429 stops, so there is no loop", async (t) => {
  const { problem, calls } = await run(t, [[429, "0"]]);
  assert.deepEqual([problem, calls], ["busy", 2]);
});

for (const [name, reply, expected] of [
  ["a 429 with a long wait", [429, "120"], "busy"],
  ["a 429 without Retry-After", [429], "busy"],
  ["402, no credits", [402, "0"], "credits"],
  ["403, bad key", [403], "setup"],
  ["500", [500, "0"], "failed"],
]) {
  test(`${name} is never tried again`, async (t) => {
    const { problem, calls } = await run(t, [reply]);
    assert.deepEqual([problem, calls], [expected, 1]);
  });
}
