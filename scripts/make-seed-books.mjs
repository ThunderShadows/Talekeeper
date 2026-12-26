// Puts simulated recordings through the app's own flow: upload, saaras:v4, sarvam-105b, bulbul:v4-flash, save.
// Then copies the finished books to seed/storybooks. Books that exist are skipped, so they are never paid for twice.
//
// 1. Start the app locally with your key in .env: npm run dev
// 2. node scripts/make-seed-books.mjs <story id> [<story id> ...] [--seed=folder with recordings/ and stories/]
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";

const app = "http://localhost:3000";
const args = process.argv.slice(2);
const input = args.find((arg) => arg.startsWith("--seed="))?.slice(7) ?? "seed";
const ids = [...new Set(args.filter((arg) => !arg.startsWith("--")))]; // A repeated name would be paid for twice.
if (!ids.length) throw new Error("Name at least one story, for example neela-siyar");
const { recordings } = JSON.parse(await readFile(`${input}/recordings/manifest.json`, "utf8"));

async function call(path, body, type = "application/json") {
  const response = await fetch(app + path, body === undefined ? {} : { method: "POST", headers: { "Content-Type": type }, body: type === "application/json" ? JSON.stringify(body) : body });
  const reply = await response.json().catch(() => ({}));
  if (!response.ok || reply.status === "failed") throw new Error(`${path} returned ${response.status}: ${JSON.stringify(reply)}`);
  return reply;
}

/** Starts a step once, then only checks on it. A failed step is never paid for again automatically. */
async function step(path, body, check = (id) => `${path}/${id}`) {
  let reply = await call(path, body);
  for (const end = Date.now() + 6 * 60_000; reply.status === "working"; reply = await call(check(reply.id))) {
    if (Date.now() > end) throw new Error(`${path} took too long`);
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  return reply;
}

async function make(story) {
  const folder = `seed/storybooks/${story}`;
  if (existsSync(folder)) return `skip ${story}: already made`;
  const recording = recordings.find((item) => item.story === story);
  if (!recording) throw new Error("no recording");
  const { source } = JSON.parse(await readFile(`${input}/stories/${story}.json`, "utf8"));

  const { url } = await call("/api/recordings/local", await readFile(`${input}/recordings/${recording.file}`), "audio/mpeg");
  const { id } = await step("/api/transcripts", { recording: url, seconds: recording.seconds });
  await step("/api/storybooks", { id });
  await step(`/api/storybooks/${id}/narration`, {}, () => `/api/storybooks/${id}/narration`);
  await call("/api/stories", { id, teller: { name: "TaleKeeper sample", relation: recording.teller } });

  const saved = JSON.parse(await readFile(`.data/stories/${id}.json`, "utf8"));
  const draft = `${folder}.new`;
  await rm(draft, { recursive: true, force: true });
  await mkdir(draft, { recursive: true });
  const pages = await Promise.all(saved.pages.map(async ({ text, audio }, i) => {
    const response = await fetch(app + audio);
    if (!response.ok) throw new Error(`page ${i + 1} audio returned ${response.status}`);
    await writeFile(`${draft}/page-${i + 1}.mp3`, Buffer.from(await response.arrayBuffer()));
    return { text, audio: `/seed/storybooks/${story}/page-${i + 1}.mp3` };
  }));
  const { contractVersion, title, language, teller, createdAt, transcript, quiz } = saved;
  const book = {
    contractVersion, id: story, title, language, teller, createdAt, sample: true,
    source: { tale: source.tale, generatedWith: ["sarvam-105b", "bulbul:v4-flash", "saaras:v4"] },
    transcript, pages, quiz,
  };
  await writeFile(`${draft}/story.json`, `${JSON.stringify(book, null, 2)}\n`);
  await rename(draft, folder);
  return `made ${story}: ${pages.length} pages, ${pages.reduce((sum, page) => sum + page.text.length, 0)} characters narrated`;
}

const results = await Promise.allSettled(ids.map(make));
results.forEach((result, i) => console.log(result.status === "fulfilled" ? result.value : `FAIL ${ids[i]}: ${result.reason.message}`));
process.exit(results.some((result) => result.status === "rejected") ? 1 : 0);
