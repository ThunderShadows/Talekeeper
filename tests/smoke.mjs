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
/** A first visit is in English, so the shelf shows these. The same names are in lib/titles.ts. */
const englishTitles = {
  "bandar-aur-magarmachh": "The Jamun Tree", "sher-aur-khargosh": "The Lion and the Rabbit", "neela-siyar": "The Blue Jackal",
  "elephants-and-mice": "The Kind Elephants and the Little Mice", punyakoti: "Punyakoti the Cow",
  "mithu-ki-rangoli": "Mithu's Rangoli", "the-travelling-moustache": "The Travelling Moustache", "the-tailors-thread": "The Tailor in the Guava Tree",
  "ajjiya-bus": "Grandma's Bus", "laal-chhatri": "The Red Umbrella", "paani-ki-baari": "Our Turn for Water",
  "paatti-vadai-kaagam": "Grandmother's Vada", "tuntuni-aar-raja": "Little Tuntuni and the Shiny Coin", "chal-re-bhoplya": "Grandma's Pumpkin", "matladu-tabelu": "The Talkative Tortoise",
};
const sampleLabel = "Sample story";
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
    need(html.includes('href="/record"'), "there is no link to the recording screen");
  },
  "a first-time visitor can reach Parents and setup from Home": async () => {
    need((await page("/")).includes('href="/parents"'), "Home has no link to the parents page");
    need((await page("/parents")).includes('href="/setup?from=parents"'), "the parents page has no link to setup");
    await page("/setup?from=parents");
  },
  "every main screen can reach Today": async () => {
    for (const path of ["/record", "/parents", "/setup", "/privacy", `/read/${stories[0].id}`]) need((await page(path)).includes('href="/"'), `${path} has no way to Today`);
  },
  "a fresh shelf shows only the expected stories with correct labels": async () => {
    const html = await page("/");
    need(stories.length > 0, "there are no stories in seed/storybooks");
    // Match each link to its own shelf entry, not a title elsewhere in the page data.
    const cards = html.match(/<article\b[^>]*>.*?<\/article>/gs) ?? [];
    // Before hydration there is no personal reading history or daily pick.
    const links = html.match(/<a\b[^>]*\bhref="\/read\/[^"]+"[^>]*>/g) ?? [];
    need(cards.length === stories.length && links.length === stories.length,
      `expected ${stories.length} seed stories, found ${cards.length} cards and ${links.length} reader links`);
    for (const { id, title, sample } of stories) {
      const card = cards.find((entry) => entry.includes(`href="/read/${id}"`));
      need(card?.includes(`>${escapeHtml(englishTitles[id] ?? title)}<`), `${id}: missing or mismatched shelf link`);
      need(card.includes(sampleLabel) === sample, `${id}: incorrect shelf label`);
    }
  },
  "links show a title, words and a picture on WhatsApp": async () => {
    for (const [path, title] of [["/", "TaleKeeper"], ...stories.map((story) => [`/read/${story.id}`, story.title])]) {
      const response = await get(path, { headers: { "User-Agent": "WhatsApp/2.24.1" } });
      const head = (await response.text()).split("</head>")[0];
      const tag = (name) => head.match(new RegExp(`<meta property="og:${name}" content="([^"]*)"`))?.[1];
      need(tag("title") === escapeHtml(title), `${path}: wrong preview title: ${tag("title")}`);
      need(tag("description"), `${path}: the preview has no description`);
      need(tag("image")?.startsWith("http"), `${path}: the preview needs a picture with a full address`);
      const picture = await get(tag("image"));
      need(picture.status === 200 && picture.headers.get("content-type") === "image/jpeg", `${path}: the preview picture doesn't open`);
    }
  },
  "recording screen opens and can save": async () => {
    const html = await page("/record");
    need(!html.includes("made all of today"), "today's limit for new stories is reached, so nobody can record until midnight IST");
    need(html.includes("Start recording"), "the record button is missing");
    need(html.includes("Or upload a recording"), "the file button is missing");
    // The screen gets its storage mode as a prop, which appears in the page data.
    need(!/\\?"storage\\?":\\?"none\\?"/.test(html), "storage is not connected, so stories can't be saved");
  },
  "recording screen links to a sample book": async () => {
    const html = await page("/record");
    const sample = stories.find((story) => story.sample && html.includes(`href="/read/${story.id}"`));
    need(sample && html.includes("Open a sample book generated with Sarvam"), "the recorder needs a labelled sample link");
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
  "a translated sample has its pages and questions, in seven languages": async () => {
    for (const language of ["hi-IN", "kn-IN", "en-IN", "ta-IN", "bn-IN", "as-IN", "ur-IN"]) {
      const { id } = stories.find((story) => story.language !== language);
      const response = await get(`/api/stories/${id}/translation?language=${language}`);
      if (response.status === 404) continue; // Nobody has asked for it yet.
      need(response.status === 200, `${language}: got ${response.status}`);
      const { status, story } = await response.json();
      need(status !== "done" || (story.pages.length > 0 && story.quiz.length > 0), `${language}: the book has no pages or questions`);
    }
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
    need(reader.includes(sampleLabel) === story.sample, "incorrect reader label");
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

const translationsDir = new URL("../seed/translations/", import.meta.url);
const translations = readdirSync(translationsDir).map((file) => JSON.parse(readFileSync(new URL(file, translationsDir), "utf8")));
checks[`all ${translations.length} sample translations open at once`] = () => Promise.all(translations.map(async ({ translationOf, language, title, pages }) => {
  const response = await get(`/api/stories/${translationOf}/translation?language=${language}`);
  const reply = await response.json();
  need(reply.status === "done", `${translationOf} in ${language}: ${response.status} ${reply.status ?? reply.problem}`);
  need(reply.story.title === title && reply.story.pages.length === pages.length, `${translationOf} in ${language}: wrong book`);
}));
// One clip per book keeps the check light on Blob's monthly limits.
checks["sample translations have sound"] = () => Promise.all([...new Set(translations.map(({ translationOf }) => translationOf))].map(async (id) => {
  const { language, pages } = translations.find(({ translationOf }) => translationOf === id);
  const response = await get(pages[0].audio, { headers: { Range: "bytes=0-1023" } });
  await response.body?.cancel();
  need(response.status === 206 && response.headers.get("content-type")?.startsWith("audio/"), `${id} in ${language}: got ${response.status}`);
}));

console.log(`Checking ${base.origin}`);
const results = await Promise.all(Object.entries(checks).map(async ([name, check]) => {
  try { await check(); return { name }; } catch (error) { return { name, problem: error.cause?.code ?? error.message }; }
}));
for (const { name, problem } of results) console.log(problem ? `FAIL ${name}\n  - ${problem}` : `ok   ${name}`);
const failed = results.filter((result) => result.problem).length;
console.log(failed ? `${failed} of ${results.length} checks failed` : `All ${results.length} checks passed`);
process.exitCode = failed ? 1 : 0;
