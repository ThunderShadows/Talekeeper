// Node 22.15+  node --experimental-transform-types --test tests/upload.mjs
// Checks that a phone can get permission to upload with every way Vercel connects a Blob store. Nothing leaves this computer.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { MockAgent, setGlobalDispatcher } from "undici";

const root = pathToFileURL(`${process.cwd()}/`);
registerHooks({
  resolve(name, context, next) {
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    if (name === "next/headers") return { url: "data:text/javascript,export const cookies = async () => ({ get() {}, set() {} })", shortCircuit: true };
    if (name.startsWith("@/")) return next(new URL(`${name.slice(2)}.ts`, root).href, context);
    if (name.startsWith("./") && context.parentURL?.endsWith(".ts")) return next(`${name}.ts`, context);
    return next(name, context);
  },
});
const { POST } = await import("../app/api/recordings/upload/route.ts");

const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const signIn = `${part({ alg: "none" })}.${part({ exp: Date.now() / 1000 + 36_000 })}.x`;
const NAMES = ["BLOB_STORE_ID", "BLOB_READ_WRITE_TOKEN", "BLOB_WEBHOOK_PUBLIC_KEY", "VERCEL_OIDC_TOKEN"];

/** Asks for an upload with these settings, and records what the app asks Vercel for. */
async function ask(settings, pathname = "recordings/recording.webm") {
  for (const name of NAMES) delete process.env[name];
  Object.assign(process.env, { NODE_ENV: "production" }, settings);
  const asked = [];
  const agent = new MockAgent();
  agent.disableNetConnect();
  setGlobalDispatcher(agent);
  agent.get(/blob\.vercel-storage\.com/).intercept({ path: () => true }).reply(404, "").persist();
  const api = agent.get("https://vercel.com");
  api.intercept({ path: (path) => path.startsWith("/api/blob") && !path.includes("signed-token") }).reply(200, { blobs: [], hasMore: false }).persist();
  api.intercept({ path: "/api/blob/signed-token", method: "POST" }).reply(200, ({ body }) => {
    const limits = JSON.parse(body);
    asked.push(limits);
    return { delegationToken: `${part({ storeId: "store_test", ...limits })}.x`, clientSigningToken: "test", validUntil: limits.validUntil };
  }).persist();
  const body = JSON.stringify({ type: "blob.generate-presigned-url", payload: { pathname, clientPayload: null, multipart: false } });
  const response = await POST(new Request("http://localhost/api/recordings/upload", { method: "POST", body }));
  return { status: response.status, reply: await response.json(), asked };
}

const store = { BLOB_STORE_ID: "store_test", VERCEL_OIDC_TOKEN: signIn };
for (const [name, settings] of [
  ["a new store", { ...store, BLOB_WEBHOOK_PUBLIC_KEY: "test" }],
  ["a new store without the webhook key", store],
  ["an older store with only a token", { BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_test_secret" }],
]) {
  test(`${name} allows one small audio upload with a random name`, async () => {
    const { status, reply, asked } = await ask(settings);
    assert.equal(status, 200);
    assert.equal(reply.presignedUrlPayload.params["vercel-blob-add-random-suffix"], "true");
    assert.equal(asked.length, 1);
    assert.deepEqual([asked[0].pathname, asked[0].operations, asked[0].maximumSizeInBytes], ["recordings/recording.webm", ["put"], 10 * 1024 * 1024]);
    assert.ok(asked[0].allowedContentTypes.every((type) => type.startsWith("audio/")));
    assert.ok(asked[0].validUntil - Date.now() <= 10 * 60 * 1000);
  });
}

test("missing settings and other file names are refused", async (t) => {
  t.mock.method(console, "error", () => {});
  for (const [settings, pathname] of [[{}], [{ BLOB_WEBHOOK_PUBLIC_KEY: "test" }], [store, "stories/a.json"], [store, "../recording.webm"]]) {
    const { status, asked } = await ask(settings, pathname);
    assert.deepEqual([status, asked.length], [400, 0]);
  }
});
