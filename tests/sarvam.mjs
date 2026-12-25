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

test("a slow 429 and its wait leave only the rest of the page timeout for the retry", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  // Native AbortSignal.timeout uses an internal clock, so drive it with the same fake timers.
  t.mock.method(AbortSignal, "timeout", (ms) => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), ms);
    return controller.signal;
  });
  const send = t.mock.method(globalThis, "fetch", async (_, { signal }) => {
    if (send.mock.callCount() === 0) {
      t.mock.timers.tick(16_000);
      return new Response(null, { status: 429, headers: { "Retry-After": "20" } });
    }
    t.mock.timers.tick(24_000);
    signal.throwIfAborted();
    return new Response("{}");
  });
  const result = sarvam("/test");
  await new Promise(setImmediate);
  t.mock.timers.tick(20_000);
  await assert.rejects(result, { name: "AbortError" });
  assert.equal(send.mock.callCount(), 2);
});

test("a caller timeout during Retry-After stops before a second request", async (t) => {
  const send = t.mock.method(globalThis, "fetch", async () =>
    new Response(null, { status: 429, headers: { "Retry-After": "1" } }));
  await assert.rejects(sarvam("/test", {}, 20), { name: "AbortError" });
  assert.equal(send.mock.callCount(), 1);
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
