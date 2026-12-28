// Node 22.15+  node --experimental-transform-types --test tests/answers.mjs
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

registerHooks({
  resolve(name, context, next) {
    if (name === "next/headers") return next("next/headers.js", context);
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    return next(name.startsWith("./") && context.parentURL?.includes("/lib/") && !context.parentURL.includes("node_modules") ? `${name}.ts` : name, context);
  },
});
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.BLOB_STORE_ID;
process.env.NODE_ENV = "development";
// Each copy keeps its own memory, like a separate server. They share the saved count.
const servers = await Promise.all(Array.from({ length: 8 }, (_, i) => import(`../lib/limits.ts?server=${i}`)));
const server = () => servers.shift();

async function inFolder(t) {
  const cwd = process.cwd();
  const folder = await mkdtemp(join(tmpdir(), "talekeeper-test-"));
  process.chdir(folder);
  t.after(async () => { process.chdir(cwd); await rm(folder, { recursive: true, force: true }); });
}
const saved = async () => JSON.parse(await readFile(`.data/usage/${(await readdir(".data/usage"))[0]}`, "utf8"));

test("600 answers at once on 3 servers stop at exactly 400, and story counts stay the same", async (t) => {
  await inFolder(t);
  const three = [server(), server(), server()];
  await three[0].countStep("story", "phone");
  const [results] = await Promise.all([
    Promise.all(Array.from({ length: 600 }, (_, i) => three[i % 3].countAnswer())),
    three[1].countStep("other", "phone"),
  ]);
  assert.equal(results.filter(Boolean).length, 400);
  const { steps, ...rest } = await saved();
  assert.deepEqual(rest, { total: 2, devices: { phone: 2 }, answers: 400 });
  assert.deepEqual(Object.values(steps), [1, 1]);
  assert.equal(await three[2].countAnswer(), false);
});

test("a server saves the count once for every 10 answers, and a restart doesn't reset it", async (t) => {
  await inFolder(t);
  const first = server();
  for (let i = 0; i < 11; i++) assert.ok(await first.countAnswer());
  assert.equal((await saved()).answers, 20);
  assert.ok(await server().countAnswer());
  assert.equal((await saved()).answers, 30);
});

test("a new day starts from 0, without using yesterday's answers", async (t) => {
  await inFolder(t);
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-25T18:29:00Z") });
  const { countAnswer } = server();
  assert.ok(await countAnswer());
  t.mock.timers.setTime(Date.parse("2026-12-25T18:31:00Z")); // Past midnight in India.
  assert.ok(await countAnswer());
  assert.deepEqual((await readdir(".data/usage")).sort(), ["2026-12-25.json", "2026-12-26.json"]);
});

test("if the count can't be saved or read, no answer is allowed, and it recovers later", async (t) => {
  await inFolder(t);
  const { countAnswer } = server();
  await writeFile(".data", "not a folder");
  await assert.rejects(countAnswer());
  await assert.rejects(countAnswer());
  await rm(".data");
  await mkdir(".data");
  assert.ok(await countAnswer());
});

test("a damaged count allows no answers and isn't overwritten", async (t) => {
  await inFolder(t);
  const { countAnswer, countStep } = server();
  await countStep("story", "phone");
  const [file] = await readdir(".data/usage");
  for (const answers of [-5, 1.5, "10", {}, null]) {
    const damaged = { ...(await saved()), answers };
    await writeFile(`.data/usage/${file}`, JSON.stringify(damaged));
    await assert.rejects(countAnswer());
    assert.deepEqual(await saved(), damaged);
  }
});

test("the public counter never holds a book's id, and still counts its steps together", async (t) => {
  await inFolder(t);
  const id = "c3".repeat(16);
  const { countStep } = await import("../lib/limits.ts?server=ids");
  await countStep(id, "phone");
  await countStep(id, "phone");
  assert.ok(!JSON.stringify(await saved()).includes(id));
  const { total, steps } = await saved();
  assert.deepEqual([total, Object.values(steps)], [1, [2]]);
});
