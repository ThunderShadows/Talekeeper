// Node 22.18+  node --test tests/words.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { TELLERS, tellerName, toldBy } from "../lib/words.ts";

test("a tapped teller shows in the chosen language, whichever language it was saved in", () => {
  for (const { name } of TELLERS) assert.deepEqual(tellerName(name["hi-IN"]), name); // Older books always have the Hindi word.
  assert.equal(tellerName("Nani")["hi-IN"], "नानी");
  assert.equal(tellerName("ಅಮ್ಮ")["en-IN"], "Mother");
  assert.equal(toldBy("दादी")["en-IN"], "Told by Dadi");
});

test("a typed name stays as it was typed", () => {
  for (const shown of Object.values(tellerName("Lakshmi"))) assert.equal(shown, "Lakshmi");
});
