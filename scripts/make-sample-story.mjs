// Makes the first sample story with sarvam-105b and bulbul:v4-flash.
// Saved outputs are reused, so running it again spends no credits.
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const id = "sher-aur-khargosh";
const dir = `seed/storybooks/${id}`;
const headers = { "api-subscription-key": process.env.SARVAM_API_KEY, "Content-Type": "application/json" };

async function sarvam(path, body) {
  const res = await fetch(`https://api.sarvam.ai${path}`, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(`${path} returned ${res.status}: ${(await res.text()).slice(0, 400)}`);
  return res.json();
}

// Describing the layout in the prompt matters: without it, sarvam-105b returned "..." or ran on until cut off.
const layout = 'Reply with JSON only, written compactly, in exactly this layout, replacing every description with real Hindi text: {"title": "<title>", "pages": [{"text": "<page 1 text>"}, ... 4 pages], "quiz": [{"question": "<question>", "options": ["<option>", "<option>", "<option>"], "answerIndex": <0, 1 or 2>, "acceptedAnswers": ["<answer>"]}, ... 3 questions]}';

await mkdir(dir, { recursive: true });
let story;
if (existsSync(`${dir}/story.json`)) {
  story = JSON.parse(await readFile(`${dir}/story.json`, "utf8"));
} else {
  const reply = await sarvam("/v2/chat/completions", {
    model: "sarvam-105b",
    reasoning_effort: "low", // Reasoning gave a more coherent, gentler story
    max_tokens: 9000,
    messages: [
      { role: "system", content: "You write gentle stories for children aged 5 to 8, in simple spoken Hindi (Devanagari script), the way a loving grandparent would tell them. Nothing scary or violent." },
      { role: "user", content: `${"Retell the Panchatantra tale of the lion and the clever rabbit. The lion must not die: he sees his reflection in the well, feels foolish, and learns to be kind. Write a short title and 4 pages of 2 to 3 short sentences each. Then write 3 easy questions a child can answer from the story, each with 3 short, different options. answerIndex is the position of the right option, counting from 0; vary it. acceptedAnswers lists 1 to 3 other short ways a child might say the right answer aloud."}\n\n${layout}` },
    ],
  });
  console.log("chat usage:", JSON.stringify(reply.usage), "finish:", reply.choices[0].finish_reason);
  const made = JSON.parse(reply.choices[0].message.content.trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
  const hindi = (v) => /[\u0900-\u097F]{2}/.test(v);
  const texts = [made.title, ...made.pages.map((p) => p.text), ...made.quiz.flatMap((q) => [q.question, ...q.options])];
  if (!texts.every(hindi)) throw new Error("The model returned empty or non-Hindi text. Nothing was saved.");
  story = {
    contractVersion: 1, id, title: made.title, language: "hi-IN", teller: { name: "TaleKeeper sample" },
    createdAt: new Date().toISOString(), sample: true,
    source: { tale: "The Lion and the Clever Rabbit (Panchatantra)", generatedWith: ["sarvam-105b", "bulbul:v4-flash"] },
    pages: made.pages.map((p, i) => ({ text: p.text, audio: `/seed/storybooks/${id}/page-${i + 1}.mp3` })),
    quiz: made.quiz,
  };
  await writeFile(`${dir}/story.json`, JSON.stringify(story, null, 2) + "\n");
}

const missing = story.pages.map((p, i) => ({ text: p.text, file: `${dir}/page-${i + 1}.mp3` })).filter((p) => !existsSync(p.file));
await Promise.all(missing.map(async ({ text, file }) => {
  const { audios } = await sarvam("/text-to-speech", { model: "bulbul:v4-flash", text, language_code: "hi-IN", speaker: "roopa_hi_narration", pace: 0.9, output_audio_codec: "mp3" });
  await writeFile(file, Buffer.from(audios[0], "base64"));
}));
console.log("narrated characters:", missing.reduce((n, p) => n + p.text.length, 0));
