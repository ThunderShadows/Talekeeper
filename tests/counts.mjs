// Node 22.15+  node --experimental-transform-types --test tests/counts.mjs
// Checks shared counts against a pretend Blob store whose cache keeps returning old copies. Nothing leaves this computer.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { MockAgent, setGlobalDispatcher } from "undici";

registerHooks({
  resolve(name, context, next) {
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    if (name.startsWith("./") && context.parentURL?.split("?")[0].endsWith(".ts")) return next(`${name}.ts`, context);
    return next(name, context);
  },
});
Object.assign(process.env, { NODE_ENV: "production", BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_test_secret", VERCEL_BLOB_RETRIES: "0" });
delete process.env.BLOB_STORE_ID;
/** Each copy of the module is like another server, with its own memory. */
const server = (n) => import(`../lib/store.ts?server=${n}`);

const name = "usage/today.json";
const add = (value) => ({ n: value.n + 1 });

/** The cache keeps the first answer it gives, even "not found", until `refresh` is called. */
function store(t, saved) {
  t.mock.method(globalThis, "setTimeout", (done) => setImmediate(done)); // No real waiting.
  const now = { text: saved === undefined ? null : JSON.stringify(saved), version: 1 };
  const seen = { now, reads: 0, asked: 0, refused: 0, refresh: () => { cached = undefined; }, value: () => JSON.parse(now.text) };
  let cached;
  const agent = new MockAgent();
  agent.disableNetConnect();
  setGlobalDispatcher(agent);
  agent.get(/blob\.vercel-storage\.com/).intercept({ path: () => true }).reply(() => {
    seen.reads++;
    cached ??= { ...now };
    if (cached.text === null) return { statusCode: 404, data: "" };
    return { statusCode: 200, data: cached.text, responseOptions: { headers: { "content-type": "application/json", etag: `"${cached.version}"` } } };
  }).persist();
  const api = agent.get("https://vercel.com");
  api.intercept({ path: (path) => path.startsWith("/api/blob"), method: "PUT" }).reply(({ headers, body }) => {
    const match = Object.entries(headers).find(([key]) => key.toLowerCase() === "x-if-match")?.[1];
    if (match ? match !== `"${now.version}"` : now.text !== null) {
      seen.refused++;
      return match ? { statusCode: 412, data: { error: { code: "precondition_failed" } } } : { statusCode: 400, data: { error: { code: "bad_request", message: "This blob already exists" } } };
    }
    now.text = String(body);
    now.version++;
    return { statusCode: 200, data: { url: `https://x/${name}`, pathname: name, etag: `"${now.version}"` } };
  }).persist();
  api.intercept({ path: (path) => path.startsWith("/api/blob"), method: "GET" }).reply(() => {
    seen.asked++;
    return now.text === null ? { statusCode: 404, data: { error: { code: "not_found" } } }
      : { statusCode: 200, data: { url: `https://x/${name}`, pathname: name, size: 1, uploadedAt: new Date().toISOString(), etag: `"${now.version}"` } };
  }).persist();
  return seen;
}

test("counts saved close together all save, while the cache still has the old copy", async (t) => {
  const { updateJson } = await server(1);
  const seen = store(t, { n: 0 });
  for (let i = 0; i < 12; i++) await updateJson(name, { n: 0 }, add);
  assert.equal(seen.value().n, 12);
  assert.equal(seen.reads, 1, "only the first count needs a read");
  assert.equal(seen.refused, 0);
});

test("counts that arrive together on one server are all kept", async (t) => {
  const { updateJson } = await server(2);
  const seen = store(t, { n: 0 });
  await updateJson(name, { n: 0 }, add);
  const together = await Promise.allSettled(Array.from({ length: 3 }, () => updateJson(name, { n: 0 }, add)));
  assert.deepEqual(together.map(({ status }) => status), ["fulfilled", "fulfilled", "fulfilled"]);
  assert.equal(seen.value().n, 4);
});

test("a count saved by another server is never lost", async (t) => {
  const [one, two] = [await server(3), await server(4)];
  const seen = store(t, { n: 0 });
  await one.updateJson(name, { n: 0 }, add);
  seen.refresh();
  await two.updateJson(name, { n: 0 }, add);
  seen.refresh();
  await one.updateJson(name, { n: 0 }, add);
  assert.equal(seen.value().n, 3);
  assert.equal(seen.refused, 1, "the first server's old copy is refused");
});

test("a refusal is only final when it was based on the newest copy", async (t) => {
  const [one, two] = [await server(5), await server(6)];
  const seen = store(t, { n: 0 });
  const limit = (value) => { if (value.n >= 1) throw new Error("limit"); return add(value); };
  await one.updateJson(name, { n: 0 }, limit);
  await assert.rejects(one.updateJson(name, { n: 0 }, limit), /limit/, "the old copy in the cache must not hide the limit");
  assert.equal(seen.value().n, 1);

  seen.refresh();
  await two.updateJson(name, { n: 0 }, () => ({ n: 0 }));
  seen.refresh();
  await one.updateJson(name, { n: 0 }, limit);
  assert.equal(seen.value().n, 1);
});

test("a file written another way, or deleted, isn't changed from memory", async (t) => {
  const { updateJson, writeJson } = await server(7);
  const seen = store(t, { n: 0 });
  await updateJson(name, { n: 0 }, add);
  seen.now.text = null; // Deleted by another server.
  seen.now.version++;
  seen.refresh();
  await updateJson(name, { n: 10 }, add);
  assert.equal(seen.value().n, 11);
  seen.now.text = null; // So that this pretend store accepts a plain write.
  await writeJson(name, { n: 50 });
  seen.refresh();
  await updateJson(name, { n: 0 }, add);
  assert.equal(seen.value().n, 51);
});

test("the first count of the day survives a cache that still says not found", async (t) => {
  const [one, two] = [await server(8), await server(9)];
  const seen = store(t);
  await one.updateJson(name, { n: 0 }, add);
  let tries = 0;
  await two.updateJson(name, { n: 0 }, (value) => { if (++tries === 3) seen.refresh(); return add(value); });
  assert.equal(seen.value().n, 2);
});
