// Reads the parent setup questions aloud, once per language, into public/setup/. Clips that exist are skipped.
//   node --env-file=.env --experimental-transform-types scripts/make-setup-clips.mjs
// Needs Node 22.15 or newer. About 2 credits for all 15. If a question's words change, delete its clip first.
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";

registerHooks({ resolve: (name, context, next) => next(name.startsWith("./") && context.parentURL?.endsWith(".ts") ? `${name}.ts` : name, context) });
const { QUESTIONS, SETUP_LANGUAGES } = await import("../lib/setup.ts");

const VOICES = { "en-IN": "shubh_en_narration_gentle", "hi-IN": "roopa_hi_narration", "kn-IN": "chaitra_kn_narration" };
const TO = { "en-IN": " to ", "hi-IN": " से ", "kn-IN": " ರಿಂದ " }; // Bulbul skips the dash in "3–5".
await mkdir("public/setup", { recursive: true });
let characters = 0;
await Promise.all(Object.keys(SETUP_LANGUAGES).map(async (language) => {
  for (const { id, ask, choices } of QUESTIONS) {
    const file = `public/setup/${language}-${id}.mp3`;
    if (existsSync(file)) continue;
    // The choices are read too, for parents who find listening easier than reading.
    const spoken = (label) => label.replace(/(\d+)–(\d+)/, (_, from, to) => `${from}${TO[language]}${to}`);
    const text = `${ask[language]} ${choices.map(({ label }) => spoken(label[language])).join(", ")}.`;
    const response = await fetch("https://api.sarvam.ai/text-to-speech/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-subscription-key": process.env.SARVAM_API_KEY },
      body: JSON.stringify({ model: "bulbul:v4-flash", text, language_code: language, speaker: VOICES[language], pace: 0.9, output_audio_codec: "mp3", output_audio_bitrate: "64k" }),
    });
    if (!response.ok) throw new Error(`${language} ${id}: Sarvam returned ${response.status}`);
    await writeFile(file, Buffer.from(await response.arrayBuffer()));
    characters += text.length;
  }
}));
console.log("characters read:", characters, "credits, about", (characters * 0.002).toFixed(1));
