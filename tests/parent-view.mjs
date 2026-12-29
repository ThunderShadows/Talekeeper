import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({ resolve: (name, context, next) => next(name.startsWith("./") && context.parentURL?.endsWith(".ts") ? name + ".ts" : name, context) });
const { parentView } = await import("../lib/parent-view.ts");
const { oftenReads } = await import("../lib/genres.ts");
const samples = ["bandar-aur-magarmachh", "elephants-and-mice", "neela-siyar", "punyakoti", "sher-aur-khargosh",
  "ajjiya-bus", "laal-chhatri", "mithu-ki-rangoli", "paani-ki-baari", "the-tailors-thread", "the-travelling-moustache",
  "paatti-vadai-kaagam", "tuntuni-aar-raja", "chal-re-bhoplya", "matladu-tabelu"];
const answers = (measures, ...firsts) => Object.fromEntries(firsts.map((first, i) => [measures + i, { asked: [{ measures, first, best: true }] }]));
const view = (results, days = {}) => parentView({ days, results, likes: {} });

test("a strength needs four first tries, three of them right", () => {
  assert.deepEqual(view({}).strong, []);
  assert.deepEqual(view(answers("remember", true, true, true)).strong, []);
  assert.deepEqual(view(answers("remember", true, true, true, false)).strong, ["remember"]);
  assert.deepEqual(view(answers("remember", true, true, false, false)).strong, [], "right later doesn't count, and nothing bad is said");
  assert.deepEqual(view({ ...answers("feeling", true, true, true, true), ...answers("detail", true, true, true, true) }).strong, ["detail", "feeling"]);
  assert.deepEqual(view({ old: { asked: [], floor: 4 }, untagged: { asked: Array(6).fill({ first: true, best: true }) } }).strong, []);
});

test("a favourite kind must stand out", () => {
  assert.equal(oftenReads({}), undefined);
  assert.equal(oftenReads({ "2026-12-26": ["neela-siyar"] }), undefined, "once isn't often");
  assert.equal(oftenReads(Object.fromEntries(samples.map((id, i) => ["2026-12-2" + i, [id]]))), undefined, "reading every sample once shows nothing");
  assert.equal(oftenReads({ "2026-12-26": ["neela-siyar"], "2026-12-27": ["neela-siyar"] }), "funny");
  assert.equal(oftenReads({ "2026-12-26": ["family-book"], "2026-12-27": ["family-book"] }), undefined, "we don't know a family book's kind");
});

test("counts match the home screen", () => {
  const { finished, days, stars } = view({ a: { asked: [{ first: false, best: true }, { first: false, best: false }] } }, { "2026-12-26": ["a"], "2026-12-27": ["a", "b"], "2026-12-28": [] });
  assert.deepEqual({ finished, days, stars }, { finished: 2, days: 2, stars: 3 });
});
