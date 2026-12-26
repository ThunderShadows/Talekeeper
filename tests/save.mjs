// Node 22.15+  node --experimental-transform-types --test tests/save.mjs
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

const root = pathToFileURL(`${process.cwd()}/`);
registerHooks({
  resolve(name, context, next) {
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    if (name === "next/headers") return next("next/headers.js", context);
    if (name === "next/cache") return { url: "data:text/javascript,export const revalidatePath = () => {}", shortCircuit: true };
    if (name.startsWith("@/")) return next(new URL(`${name.slice(2)}.ts`, root).href, context);
    if (name.startsWith("./") && context.parentURL?.endsWith(".ts")) return next(`${name}.ts`, context);
    return next(name, context);
  },
});
const { POST } = await import("../app/api/stories/route.ts");
const { writeJson } = await import("../lib/store.ts");

test("saving again after a lost reply returns the name that was saved first", async (t) => {
  const cwd = process.cwd();
  const dir = await mkdtemp(join(tmpdir(), "talekeeper-test-"));
  process.chdir(dir);
  t.after(async () => {
    process.chdir(cwd);
    await rm(dir, { recursive: true, force: true });
  });
  process.env.NODE_ENV = "development";
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_STORE_ID;
  const id = "c".repeat(32);
  const teller = { name: "Full Name", relation: "Grandmother" };
  await writeJson(`stories/${id}.json`, { id, teller });
  const response = await POST(new Request("http://localhost/api/stories", { method: "POST", body: JSON.stringify({ id, teller: { name: "Nickname" } }) }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { id, teller });
});
