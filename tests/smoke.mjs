// Quick checks against a running TaleKeeper site. Makes no Sarvam calls and saves nothing.
//   node tests/smoke.mjs                       checks http://localhost:3000
//   node tests/smoke.mjs https://<live link>   checks the live link
import { readdirSync, readFileSync } from "node:fs";

const base = new URL(process.argv[2] ?? "http://localhost:3000");
const seedDir = new URL("../seed/storybooks/", import.meta.url);
const stories = readdirSync(seedDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => JSON.parse(readFileSync(new URL(`${entry.name}/story.json`, seedDir), "utf8")));

// A redirect fails the check: it usually means the link asks people to log in.
const get = (path, init = {}) => fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(20_000), ...init });
const need = (ok, message) => { if (!ok) throw new Error(message); };
const sampleLabel = (story) => story.source?.generatedWith.includes("OpenAI Sound") ? "Sample story narrated with OpenAI Sound" : "Sample story generated with Sarvam";
const escapeHtml = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");

async function page(path) {
  const response = await get(path);
  need(response.status === 200, `expected 200, got ${response.status} ${response.headers.get("location") ?? ""}`);
  return response.text();
}

/** Sends a request the server must refuse before it does any work. */
async function refused(path, statuses, body) {
  const init = body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
  const { status } = await get(path, init);
  need(statuses.includes(status), `expected ${statuses.join(" or ")}, got ${status}`);
}

const checks = {
  "home page opens without a login": async () => {
    const html = await page("/");
    need(html.includes("TaleKeeper"), "the page does not mention TaleKeeper");
    need(html.includes("width=device-width"), "the mobile viewport tag is missing");
    const record = html.match(/<a\b[^>]*href="\/record"[^>]*>.*?<\/a>/s)?.[0];
    need(record?.includes("कहानी सुनाएँ") && record.includes("Tell a story"), "the recorder link needs both languages");
  },
  "home page shows and labels the sample stories": async () => {
    const html = await page("/");
    need(stories.length > 0, "there are no stories in seed/storybooks");
    // Match each link to its own shelf entry, not a title elsewhere in the page data.
    const cards = html.match(/<article\b[^>]*>.*?<\/article>/gs) ?? [];
    // Listen and quiz shortcuts point to fragments of the featured book.
    const links = html.match(/<a\b[^>]*\bhref="\/read\/[^"#]+"[^>]*>/g) ?? [];
    need(cards.length === stories.length && links.length === stories.length,
      `expected ${stories.length} seed stories, found ${cards.length} cards and ${links.length} reader links`);
    need(cards[0].includes('href="/read/sher-aur-khargosh"') && cards[0].includes("Sample story generated with Sarvam"),
      "the first visit should feature the Hindi lion and rabbit book with its Sarvam credit");
    for (const text of ["पढ़ें", "Read", "सुनें", "Listen"]) {
      need(cards[0].includes(`>${text}<`), `missing home action: ${text}`);
    }
    for (const story of stories) {
      const { id, title, sample } = story;
      const card = cards.find((entry) => entry.includes(`href="/read/${id}"`));
      need(card?.includes(`>${escapeHtml(title)}<`), `${id}: missing or mismatched shelf link`);
      need(card.includes(sampleLabel(story)) === sample, `${id}: incorrect shelf label`);
    }
  },
  "recording screen opens with storage connected": async () => {
    const html = await page("/record");
    need(!html.includes("made all of today"), "today's limit for new stories is reached, so nobody can record until midnight IST");
    need(html.includes("Start recording"), "the record button is missing");
    need(html.includes("Choose an audio file"), "the file button is missing");
    // The screen gets its storage mode as a prop, which appears in the page data.
    need(!/\\?"storage\\?":\\?"none\\?"/.test(html), "storage is not connected, so stories can't be saved");
  },
  "recording screen links to a sample book": async () => {
    const html = await page("/record");
    const sample = stories.find((story) => story.sample && html.includes(`href="/read/${story.id}"`));
    need(sample && html.includes("Open a sample book generated with Sarvam"), "the recorder needs a labelled sample link");
    need(sample.source?.generatedWith.some(name => name.startsWith("bulbul:")), "the recorder must link to a Sarvam book");
    if (stories.some((story) => story.sample && story.transcript?.trim())) {
      need(sample.transcript?.trim(), "the recorder should open a book made from a simulated recording");
    }
  },
  "pages and scripts do not contain keys": async () => {
    // Vercel's upload library contains the name BLOB_READ_WRITE_TOKEN, so look for a real token instead.
    const pages = await Promise.all(["/", "/record"].map(page));
    const scripts = [...new Set(pages.flatMap((html) => [...html.matchAll(/src="([^"]+\.js[^"]*)"/g)].map((match) => match[1].replaceAll("&amp;", "&"))))];
    need(scripts.length > 0, "no scripts were found to check");
    const sources = await Promise.all(scripts.map(page));
    for (const source of [...pages, ...sources]) need(!/api-subscription-key|SARVAM_API_KEY|vercel_blob_rw_[a-z0-9]/i.test(source), "a key, or code that uses the Sarvam key, reached the browser");
  },
  "can be added to the home screen": async () => {
    const link = (await page("/")).match(/<link rel="manifest" href="([^"]+)"/)?.[1];
    need(link, "the home page has no manifest link");
    const manifest = JSON.parse(await page(link));
    need(manifest.name && manifest.start_url && manifest.display === "standalone", "the manifest is incomplete");
    for (const size of ["192x192", "512x512"]) need(manifest.icons?.some((icon) => icon.sizes === size), `the ${size} icon is missing`);
    await Promise.all(manifest.icons.map(async ({ src }) => {
      const response = await get(src);
      await response.arrayBuffer();
      need(response.status === 200 && response.headers.get("content-type") === "image/png", `${src} did not load as a PNG`);
    }));
  },
  "transcript route refuses bad input": () => refused("/api/transcripts", [400], {}),
  "storybook route refuses bad input": () => refused("/api/storybooks", [400], {}),
  "unknown transcript is not found": () => refused("/api/transcripts/not-an-id", [404]),
  "unknown storybook is not found": () => refused("/api/storybooks/not-an-id", [404]),
};

for (const story of stories) {
  checks[`reader opens: ${story.id}`] = async () => {
    const html = await page(`/read/${story.id}`);
    const reader = html.match(/<main\b[^>]*>.*?<\/main>/s)?.[0];
    need(reader?.includes(`>${escapeHtml(story.title)}<`), "wrong book title");
    need(reader.includes(sampleLabel(story)) === story.sample, "incorrect reader label");
    const first = story.pages[0];
    need(reader.includes(escapeHtml(first.text)), "wrong first page");
    need(reader.match(/<audio\b[^>]*>/)?.[0].includes(`src="${escapeHtml(first.audio)}"`), "wrong opening audio");
  };
  checks[`narration plays: ${story.id}`] = () => Promise.all(story.pages.map(async ({ audio }, i) => {
    // iPhones ask for audio in parts, so the server must answer 206.
    const response = await get(audio, { headers: { Range: "bytes=0-1023" } });
    const bytes = await response.arrayBuffer();
    need(response.status === 206, `page ${i + 1}: expected 206, got ${response.status}`);
    need(response.headers.get("content-type")?.startsWith("audio/"), `page ${i + 1}: not served as audio`);
    need(bytes.byteLength === 1024, `page ${i + 1}: expected 1024 bytes, got ${bytes.byteLength}`);
  }));
}

console.log(`Checking ${base.origin}`);
const results = await Promise.all(Object.entries(checks).map(async ([name, check]) => {
  try { await check(); return { name }; } catch (error) { return { name, problem: error.cause?.code ?? error.message }; }
}));
for (const { name, problem } of results) console.log(problem ? `FAIL ${name}\n  - ${problem}` : `ok   ${name}`);
const failed = results.filter((result) => result.problem).length;
console.log(failed ? `${failed} of ${results.length} checks failed` : `All ${results.length} checks passed`);
process.exitCode = failed ? 1 : 0;
