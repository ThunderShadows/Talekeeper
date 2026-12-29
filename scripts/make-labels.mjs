// Translates the app's buttons and messages with Sarvam 105B into labels/<language>.json. Only labels that are missing are sent.
//   node --env-file=.env --experimental-transform-types scripts/make-labels.mjs ta-IN te-IN
// Read the result before using it: names for grandparents and "{0} of {1}" often come out wrong.
// Needs Node 22.15 or newer. About 4 credits for a whole language. Add --count to only list what is missing, which costs nothing.
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { LANGUAGES } from "../lib/languages.ts";

const STRING = String.raw`"(?:[^"\\]|\\.)*"|${"`"}(?:[^${"`"}\\]|\\.)*${"`"}`;
const CALL = new RegExp(String.raw`\b(?:t|say|words)\(\s*(?:[^()"${"`"}]*\?\s*(${STRING})\s*:\s*)?(${STRING})\s*,\s*(${STRING})\s*,\s*(?:${STRING})\s*,?\s*\)`, "g");
/** "Page ${page} of ${pages}" becomes "Page {0} of {1}". */
const plain = (code) => { let n = 0; return JSON.parse(`"${code.slice(1, -1).replace(/\$\{[^}]*\}/g, () => `{${n++}}`).replace(/\\([`'$])/g, "$1").replace(/(?<!\\)"/g, '\\"')}"`); };

/** Every English label in the code, with its Hindi, which shows Sarvam what a short word means. */
export async function findLabels() {
  const found = new Map();
  for (const folder of ["lib", "app"]) for (const name of (await readdir(folder, { recursive: true })).filter((file) => /\.tsx?$/.test(file)).sort()) {
    for (const [, one, english, hindi] of (await readFile(`${folder}/${name}`, "utf8")).matchAll(CALL)) for (const text of [one, english]) {
      if (text && /[a-z]/i.test(plain(text))) found.set(plain(text), plain(hindi));
    }
  }
  return found;
}

/** A button has no full stop in English, so it gets none in another language. */
const tidy = (english, said) => (typeof said !== "string" ? said : /[.!?:]\s*$/.test(english) ? said.trim() + (english.endsWith(" ") ? " " : "") : said.trim().replace(/\s*[.।۔᱾꯫]+$/u, ""));
const holes = (text) => (text.match(/\{\d\}/g) ?? []).sort().join();
const NAMES = /TaleKeeper|Sarvam( Translate| 105B)?|WhatsApp|Google|Saaras v4|Bulbul v4|Mayura|OpenAI|Chrome|Safari|Gmail|\bv?\d+\w*\b/g;
/** Why a translation can't be used, or nothing if it can. */
export function wrong(english, said, script) {
  if (typeof said !== "string" || !said.trim()) return "empty";
  if (holes(english) !== holes(said)) return "placeholders";
  if (["TaleKeeper", "Sarvam", "WhatsApp", "Google"].some((name) => english.includes(name) && !said.includes(name))) return "name";
  if (/(\p{M})\1/u.test(said)) return "doubled sign";
  const letters = said.replace(NAMES, "").match(/\p{L}/gu) ?? [];
  const own = letters.filter((letter) => new RegExp(`\\p{Script=${script}}`, "u").test(letter));
  if (/[a-z]{2}/i.test(english.replace(NAMES, "")) && own.length < letters.length * 0.8) return "script";
  if (said.length > english.length * 3 + 20) return "too long";
}

// Sarvam allows 60 replies a minute for everyone together, and each takes about half a minute.
let free = 16;
const waiting = [];
async function inTurn(work) {
  if (free) free--; else await new Promise((next) => waiting.push(next));
  try { return await work(); } finally { const next = waiting.shift(); if (next) next(); else free++; }
}

const STYLE = (name, script) => `written in the ${script.replace("_", " ")} script. Use short, warm, everyday words that a grandparent or a child understands, in the polite, correct style of a printed children's book, with no slang. A button stays a short button. Keep TaleKeeper, Sarvam, WhatsApp, Google, Chrome, Safari, Saaras, Bulbul and Mayura in English letters, and write other English words, such as "sign in", in ${name} letters. Keep every {0} and {1} exactly. "at {0}" means once the child has that many stars.`;

/** `labels` are [English, Hindi], or [English, Hindi, translation] to have the translations proofread. */
async function ask(language, labels) {
  const { name, script } = LANGUAGES[language];
  const response = await fetch("https://api.sarvam.ai/v2/chat/completions", {
    method: "POST",
    headers: { "api-subscription-key": process.env.SARVAM_API_KEY, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(170_000),
    body: JSON.stringify({
      model: "sarvam-105b", reasoning_effort: "low", max_tokens: 16_000,
      messages: [
        { role: "system", content: `${labels[0].length === 3
          ? `You proofread the ${name} buttons and short messages of a children's story app, ${STYLE(name, script)} Each item has the English, its Hindi and the ${name} to check. Correct any wrong meaning, missing part, spelling or grammar mistake, and any Hindi word that isn't used in ${name}. Copy it unchanged if it is already right.`
          : `You translate the buttons and short messages of a children's story app into ${name}, ${STYLE(name, script)} Each item has the English and its Hindi, which shows the meaning. Never leave a sentence in Hindi.`} Reply with JSON only: {"labels": ["<${name}>", ...]}, with exactly ${labels.length} in the same order.` },
        { role: "user", content: JSON.stringify(labels.map(([en, hi, check]) => ({ en, hi, check }))) },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Sarvam returned ${response.status}`);
  const { choices, usage } = await response.json();
  spent += (usage.prompt_tokens * 10 + usage.completion_tokens * 25) / 1e6;
  try {
    const said = JSON.parse(choices[0].message.content.replace(/^```(?:json)?\s*|\s*```$/g, "")).labels;
    return said.length === labels.length ? said : [];
  } catch { return []; }
}

let spent = 0;
if (import.meta.main ?? process.argv[1]?.endsWith("make-labels.mjs")) {
  const all = await findLabels();
  const count = process.argv.includes("--count");
  await mkdir("labels", { recursive: true });
  await Promise.all(process.argv.slice(2).filter((code) => code in LANGUAGES).map(async (language) => {
    const file = `labels/${language}.json`;
    const words = existsSync(file) ? JSON.parse(await readFile(file, "utf8")) : {};
    const missing = () => [...all].filter(([english]) => !Object.hasOwn(words, english));
    if (count) return console.log(language, missing().length, "missing of", all.size);
    const problems = {};
    const groups = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
    const run = (list, size) => Promise.all(groups(list, size).map(async (group) => {
      const said = await inTurn(() => ask(language, group)).catch((error) => { console.error(language, error.message); return []; });
      group.forEach(([english, , before], n) => {
        const now = tidy(english, said[n]);
        const problem = wrong(english, now, LANGUAGES[language].script);
        if (!problem) { words[english] = now; delete problems[english]; if (before && before !== now) changed++; } else if (!before) problems[english] = `${problem}: ${now}`;
      });
    }));
    let changed = 0;
    const added = missing();
    await run(added, 40);
    await run(missing(), 15); // Whatever failed gets one more try, in smaller groups.
    await run(added.filter(([english]) => words[english]).map(([english, hindi]) => [english, hindi, words[english]]), 40);
    await writeFile(file, `${JSON.stringify(Object.fromEntries([...all.keys()].filter((key) => key in words).map((key) => [key, words[key]])), null, 1)}\n`);
    console.log(language, Object.keys(words).length, "of", all.size, "proofreading changed", changed, Object.entries(problems));
  }));
  console.log("credits, about", spent.toFixed(2));
}
