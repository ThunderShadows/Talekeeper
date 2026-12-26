// Translates the sample books into every other language with the app's own code, so they open at once and cost nothing.
//   node --env-file=.env --experimental-transform-types scripts/make-seed-translations.mjs [story] [language]
// Needs Node 22.15 or newer. About 3 credits a book. Finished ones are skipped, and unfinished ones resume from .data,
// so nothing is paid for twice. Words go to seed/translations, and narration to our Vercel Blob store.
// Without access to the store (BLOB_STORE_ID and VERCEL_OIDC_TOKEN, or BLOB_READ_WRITE_TOKEN), books are only made in .data.
import { put } from "@vercel/blob";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";

registerHooks({
  resolve(name, context, next) {
    if (name === "next/headers") return next("next/headers.js", context);
    if (name === "server-only") return next("next/dist/compiled/server-only/empty.js", context);
    if (name.startsWith("./") && context.parentURL?.endsWith(".ts")) return next(name + ".ts", context);
    return next(name, context);
  },
});
process.env.NODE_ENV = "development"; // Keeps the working files in .data.
const { BLOB_READ_WRITE_TOKEN: token, BLOB_STORE_ID: storeId, VERCEL_OIDC_TOKEN: oidcToken } = process.env;
const store = token ? { token } : storeId && oidcToken ? { storeId, oidcToken } : null;
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.BLOB_STORE_ID;
const { finished, otherLanguages, translate, translationId } = await import("../lib/translate.ts");
const { narratePage } = await import("../lib/narrate.ts");
const { getSeedStories } = await import("../lib/seed.ts");
const { readJson, readStored, writeJson } = await import("../lib/store.ts");

const AT_ONCE = 5;
const [onlyStory, onlyLanguage] = process.argv.slice(2);

async function make(story, language) {
  const id = translationId(story.id, language);
  const file = `seed/translations/${id}.json`;
  if (existsSync(file) && (await readFile(file, "utf8")).includes('"audio": "https://')) return;
  let draft = await readJson(`storybooks/${id}/draft.json`);
  if (!draft?.review?.done) {
    draft = await translate(story, language, id);
    if (!draft.review.done) throw new Error("the review failed, so run this again");
    await writeJson(`storybooks/${id}/draft.json`, draft);
  }
  const pages = await Promise.all(draft.pages.map(async (_, i) => {
    const { text, audio } = await narratePage(draft, i);
    const clip = audio.split("clip=")[1];
    if (!store) return { text, audio };
    // The name comes from the words and voice, so an upload that is repeated only replaces itself.
    const { bytes } = await readStored(`storybooks/${id}/${clip}`);
    const { url } = await put(`translations/${id}/${clip}`, bytes, { ...store, access: "public", contentType: "audio/mpeg", addRandomSuffix: false, allowOverwrite: true });
    return { text, audio: url };
  }));
  if (!store) return console.log("made in .data, not uploaded:", story.id, language);
  // Written last, so a book only appears once it's complete.
  await writeFile(file, JSON.stringify(finished(story, draft, pages), null, 2) + "\n");
  console.log("made", story.id, language, draft.review.changes.length, "corrections,", draft.review.tokens, "review tokens");
}

await mkdir("seed/translations", { recursive: true });
const jobs = (await getSeedStories()).filter(({ id }) => !onlyStory || id === onlyStory)
  .flatMap((story) => otherLanguages(story).filter((language) => !onlyLanguage || language === onlyLanguage).map((language) => ({ story, language })));
let stop = false;
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  for (let job; !stop && (job = jobs.shift());) {
    try {
      await make(job.story, job.language);
    } catch (error) {
      console.error("FAILED", job.story.id, job.language, error.message);
      process.exitCode = 1;
      if (error.problem === "credits" || error.problem === "setup") stop = true; // Trying the rest would only fail too.
    }
  }
}));
