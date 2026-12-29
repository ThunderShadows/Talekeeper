// Reads the sample stories aloud with bulbul:v4-flash, as simulated grandparent recordings in seed/recordings/.
// A story is recorded again only if its text or voice changed. Nothing is retried.
//   node scripts/make-recordings.mjs --plan                    lists what would be recorded, spends nothing
//   node --env-file=.env scripts/make-recordings.mjs           records every missing or changed story
//   node --env-file=.env scripts/make-recordings.mjs <id> ...  records only these
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";

const stories = "seed/stories";
const dir = "seed/recordings";
const manifestFile = `${dir}/manifest.json`;

// Bulbul has no voices marked as older, so these are warm voices made lower and slower.
// Where possible, they differ from the voices in lib/narrate.ts, so the teller and the finished book sound different.
const VOICES = {
  "bandar-aur-magarmachh": "ratan_hi_latenight_warm",
  "neela-siyar": "roopa_hi_companion",
  "paatti-vadai-kaagam": "meenakshi_ta_narration",
  punyakoti: "suchitra_kn_narration",
  "matladu-tabelu": "venkat_te_narration",
  "tuntuni-aar-raja": "roopa_bn_conversational",
  "chal-re-bhoplya": "mrunal_mr_narration",
  "elephants-and-mice": "girish_en_documentary",
  "mithu-ki-rangoli": "roopa_hi_companion",
  "the-travelling-moustache": "girish_en_documentary",
  "the-tailors-thread": "roopa_hi_companion",
  "ajjiya-bus": "suchitra_kn_narration",
  "laal-chhatri": "roopa_hi_companion",
  "paani-ki-baari": "ratan_hi_latenight_warm",
};
const SOUND = { pace: 0.85, pitch: -0.15, output_audio_codec: "mp3", output_audio_bitrate: "64k" };
const BYTES_PER_SECOND = 64_000 / 8;
const CREDITS_PER_CHARACTER = 2 / 1000;

// The languages whose stories are recorded. Sumanth added the last four on 29 Dec (docs/DECISIONS.md, 27).
const CHECKED = ["hi-IN", "kn-IN", "en-IN", "ta-IN", "bn-IN", "mr-IN", "te-IN"];

const args = process.argv.slice(2);
const plan = args.includes("--plan");
const ids = args.filter((arg) => arg !== "--plan");

const all = readdirSync(stories).filter((file) => file.endsWith(".json")).sort().map((file) => JSON.parse(readFileSync(`${stories}/${file}`, "utf8")))
  .filter(({ language }) => CHECKED.includes(language));
const unknown = ids.filter((id) => !all.some((story) => story.id === id));
if (unknown.length) throw new Error(`Unknown or unchecked story: ${unknown.join(", ")}`);
const voiceless = all.filter((story) => !VOICES[story.id]);
if (voiceless.length) throw new Error(`Choose a voice for: ${voiceless.map((story) => story.id).join(", ")}`);

const request = (story) => ({ model: "bulbul:v4-flash", text: story.text, language_code: story.language, speaker: VOICES[story.id], ...SOUND });
const fingerprint = (story) => createHash("sha256").update(JSON.stringify(request(story))).digest("hex").slice(0, 16);

const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : { recordings: [] };
const upToDate = (story) => existsSync(`${dir}/${story.id}.mp3`) && manifest.recordings.some((entry) => entry.story === story.id && entry.fingerprint === fingerprint(story));
const chosen = all.filter((story) => !ids.length || ids.includes(story.id));
const missing = chosen.filter((story) => !upToDate(story));
for (const story of chosen) console.log(`${missing.includes(story) ? "to record" : "saved    "} ${story.language} ${story.id} (${VOICES[story.id]}, ${story.text.length} characters)`);
const characters = (list) => list.reduce((sum, story) => sum + story.text.length, 0);
console.log(`Estimated credits: ${(characters(missing) * CREDITS_PER_CHARACTER).toFixed(2)}`);

/** Finds the first MP3 frame, after any ID3 tag, so an error page is never saved as a recording. */
function isMp3(audio) {
  let start = 0;
  if (audio.toString("latin1", 0, 3) === "ID3") start = 10 + audio.subarray(6, 10).reduce((size, byte) => size * 128 + (byte & 127), 0);
  return audio.length > start + BYTES_PER_SECOND * 10 && audio[start] === 0xff && (audio[start + 1] & 0xe0) === 0xe0;
}

async function record(story) {
  // Only the streaming address supports smaller files (see lib/narrate.ts).
  const response = await fetch("https://api.sarvam.ai/text-to-speech/stream", {
    method: "POST",
    headers: { "api-subscription-key": process.env.SARVAM_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(request(story)),
    signal: AbortSignal.timeout(180_000),
  });
  if (!response.ok) throw new Error(`Sarvam returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
  const audio = Buffer.from(await response.arrayBuffer());
  if (!isMp3(audio)) throw new Error(`the reply was not a usable MP3 (${audio.length} bytes)`);
  await writeFile(`${dir}/${story.id}.mp3`, audio);
  return {
    file: `${story.id}.mp3`, story: story.id, title: story.title, language: story.language, teller: story.teller,
    voice: VOICES[story.id], pace: SOUND.pace, pitch: SOUND.pitch, seconds: Math.round(audio.length / BYTES_PER_SECOND), fingerprint: fingerprint(story),
  };
}

if (!plan && missing.length) {
  if (!process.env.SARVAM_API_KEY) throw new Error("Add SARVAM_API_KEY to .env, then run this with node --env-file=.env");
  await mkdir(dir, { recursive: true });
  const results = await Promise.allSettled(missing.map(record));
  const made = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
  const kept = manifest.recordings.filter((entry) => !made.some((next) => next.story === entry.story));
  if (made.length) {
    await writeFile(manifestFile, JSON.stringify({
      label: "Simulated recordings generated with Sarvam. Not real grandparents or family recordings.",
      generatedWith: "bulbul:v4-flash",
      recordings: [...kept, ...made].sort((a, b) => a.story.localeCompare(b.story)),
    }, null, 2) + "\n");
  }
  results.forEach((result, i) => console.log(result.status === "fulfilled" ? `made ${missing[i].id}: ${result.value.seconds} seconds` : `FAIL ${missing[i].id}: ${result.reason.message}`));
  console.log(`Requests: ${results.length}. Credits for saved recordings: ${(characters(missing.filter((story) => made.some((next) => next.story === story.id))) * CREDITS_PER_CHARACTER).toFixed(2)}. Add this run to BUDGETS.md.`);
  if (made.length < results.length) process.exitCode = 1;
}
