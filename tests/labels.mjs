// Node 22.15+  node --experimental-transform-types --test tests/labels.mjs
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { label } from "../lib/labels.ts";
import { LANGUAGES } from "../lib/languages.ts";
import { findLabels, wrong } from "../scripts/make-labels.mjs";

const files = await Promise.all((await readdir("labels")).map(async (name) => [name.replace(".json", ""), JSON.parse(await readFile(`labels/${name}`, "utf8"))]));

test("every label file has every label in the code, in its own script and with its numbers", async () => {
  const all = await findLabels();
  assert.ok(all.size > 250, String(all.size));
  for (const [language, words] of files) {
    assert.deepEqual([...all.keys()].filter((english) => !words[english]), [], `${language} is missing some. Run scripts/make-labels.mjs ${language}`);
    for (const [english, said] of Object.entries(words)) {
      assert.equal(wrong(english, said, LANGUAGES[language].script), undefined, `${language}: ${english} -> ${said}`);
      assert.equal(said.endsWith(" "), english.endsWith(" "), `${language}: the space after "${english}"`);
    }
  }
});

test("each label file is one the app can load", async () => {
  const code = await readFile("lib/labels.ts", "utf8");
  for (const [language] of files) assert.ok(code.includes(`"${language}": () => import("../labels/${language}.json")`), language);
});

test("a score keeps its numbers the right way round", () => {
  for (const [language, words] of files) {
    const said = label(words, "2 of 5 right on the first try");
    assert.ok(said.includes("2") && said.includes("5"), language);
    if (language !== "en-IN") assert.ok(said.indexOf("5") < said.indexOf("2"), `${language}: ${said}`); // "Out of 5, 2 right" in these languages.
  }
});
