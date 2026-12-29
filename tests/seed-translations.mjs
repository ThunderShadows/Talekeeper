// Node 22.15+  node --experimental-transform-types --test tests/seed-translations.mjs
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve(name, context, next) {
    if (name === "next/headers") return next("next/headers.js", context);
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    if (name.startsWith("./") && context.parentURL?.endsWith(".ts")) return next(name + ".ts", context);
    return next(name, context);
  },
});
const { otherLanguages, translationId } = await import("../lib/translate.ts");
const { getSeedStories, getSeedTranslation } = await import("../lib/seed.ts");
const sentences = (text) => (text.match(/[^.!?।]+[.!?।]*["'”’]*/g) ?? []).map((s) => s.trim()).filter(Boolean);

/** The ones Mayura and Bulbul know. The other 12 languages are translated when a family first asks. */
const READY = ["hi-IN", "en-IN", "bn-IN", "gu-IN", "kn-IN", "ml-IN", "mr-IN", "od-IN", "pa-IN", "ta-IN", "te-IN"];

/** These have every main language ready. The newer samples (#248) have a few, and the rest are translated when a family first asks. */
const TRANSLATED = ["bandar-aur-magarmachh", "elephants-and-mice", "neela-siyar", "punyakoti", "sher-aur-khargosh"];

test("the first five sample books have a complete, reviewed translation in the 11 main languages, and any other saved one is complete too", async () => {
  const wanted = [];
  const books = await getSeedStories();
  assert.equal(books.filter(({ id }) => TRANSLATED.includes(id)).length, TRANSLATED.length, "a sample book is missing");
  for (const story of books) for (const language of otherLanguages(story).filter((one) => READY.includes(one))) {
    const id = translationId(story.id, language);
    const name = `${story.id} in ${language}`;
    const book = await getSeedTranslation(id);
    if (!book && !TRANSLATED.includes(story.id)) continue;
    wanted.push(`${id}.json`);
    assert.ok(book, `${name}: missing. Run scripts/make-seed-translations.mjs`);
    assert.deepEqual([book.id, book.language, book.translationOf, book.sample, book.review.done], [id, language, story.id, true, true], name);
    assert.equal(book.pages.length, story.pages.length, `${name}: pages`);
    book.pages.forEach(({ text, audio }, i) => {
      const said = sentences(text);
      assert.ok(said.length >= sentences(story.pages[i].text).length, `${name}, page ${i + 1}: a sentence is missing`);
      assert.equal(new Set(said).size, said.length, `${name}, page ${i + 1}: a sentence is repeated`);
      assert.match(audio, new RegExp(`^https://[a-z0-9]+\\.public\\.blob\\.vercel-storage\\.com/translations/${id}/[a-f0-9]{64}\\.mp3$`), `${name}, page ${i + 1}: audio`);
    });
    assert.equal(book.quiz.length, story.quiz.length, name);
    for (const { options, answerIndex } of book.quiz) assert.ok(new Set(options).size === 3 && options[answerIndex], name);
    if (language === "kn-IN") assert.doesNotMatch(JSON.stringify([book.pages, book.quiz]), /ಆತ|ಅವನ/, `${name}: an animal is called "he"`);
  }
  assert.deepEqual((await readdir("seed/translations")).sort(), wanted.sort(), "extra or missing files");
});

test("no translation audio is kept in the repo", async () => {
  assert.ok((await readdir("seed/translations")).every((file) => file.endsWith(".json")));
  assert.ok(!(await readdir("public")).includes("translations"));
});
