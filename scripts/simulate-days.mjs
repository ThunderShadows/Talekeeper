// Simulates a child reading over several days, in Chrome without a window, with a pretend date and microphone.
// It checks today's story, the story check, the stars and the streak, including a missed day.
//
// 1. Start the app: npm run dev
// 2. node scripts/simulate-days.mjs [url] [--spoken=clip.wav]     Needs Node 22.18+ and Chrome (or CHROME=path)
//
// --spoken answers day 3's last question aloud, with a short clip that repeats for 4 seconds. It uses under 0.1 credits.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { storyCheck } from "../lib/check.ts";

const args = process.argv.slice(2);
const site = (args.find((arg) => !arg.startsWith("--")) ?? "http://localhost:3000").replace(/\/$/, "");
const spoken = args.find((arg) => arg.startsWith("--spoken="))?.slice(9);
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const stories = {};
for (const id of await readdir("seed/storybooks")) stories[id] = JSON.parse(await readFile(`seed/storybooks/${id}/story.json`, "utf8"));
const samples = Object.keys(stories).length;

// Each day: how many quiz answers to get right, or null for a day without reading.
const plan = [["2026-12-26", 2], ["2026-12-27", 1], ["2026-12-28", 2], ["2026-12-29", null], ["2026-12-30", 0], ["2026-12-31", 2]];

const profile = await mkdtemp(join(tmpdir(), "talekeeper-days-"));
// Chrome's audio sandbox can't read the clip, and would record silence without saying so.
const browser = spawn(chrome, [
  "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--mute-audio",
  "--autoplay-policy=no-user-gesture-required", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
  ...(spoken ? [`--use-file-for-fake-audio-capture=${resolve(spoken)}`, "--disable-features=AudioServiceSandbox"] : []), "about:blank",
], { stdio: ["ignore", "ignore", "pipe"] });

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let socket;
try {
  const address = await new Promise((done, fail) => {
    let text = "";
    browser.on("error", fail);
    browser.on("exit", () => fail(new Error("Chrome stopped")));
    browser.stderr.on("data", (part) => { const found = (text += part).match(/ws:\/\/([^/]+)\//); if (found) done(found[1]); });
  });
  const pages = await (await fetch(`http://${address}/json`)).json();
  socket = new WebSocket(pages.find((page) => page.type === "page").webSocketDebuggerUrl);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });
  let last = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => { const reply = JSON.parse(data); waiting.get(reply.id)?.(reply); waiting.delete(reply.id); };
  const send = (method, params = {}) => new Promise((done, fail) => {
    const id = ++last;
    waiting.set(id, ({ result, error }) => (error ? fail(new Error(`${method}: ${error.message}`)) : done(result)));
    socket.send(JSON.stringify({ id, method, params }));
  });
  const run = async (code) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true, userGesture: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const until = async (code, what, seconds = 15) => {
    for (const end = Date.now() + seconds * 1000; Date.now() < end; await wait(100)) {
      const value = await run(code).catch(() => null); // The page may be changing.
      if (value) return value;
    }
    throw new Error(`Waited too long for: ${what}`);
  };
  const click = (selector, position = 0) => run(`[...document.querySelectorAll(${JSON.stringify(selector)})].at(${position}).click()`);

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
  let pretend;
  const setDay = async (day) => {
    if (pretend) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: pretend });
    ({ identifier: pretend } = await send("Page.addScriptToEvaluateOnNewDocument", { source: `{
      const shift = Date.parse("${day}T10:00:00+05:30") - Date.now(), Real = Date;
      Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() + shift); } static now() { return Real.now() + shift; } };
    }` }));
  };
  const open = async (path) => {
    await run("window.leaving = true").catch(() => {});
    await send("Page.navigate", { url: site + path });
    await until("!window.leaving && document.readyState === 'complete'", path);
  };
  /** What a family sees on the home screen. */
  const home = async () => {
    await open("/");
    return until(`(() => {
      const link = document.querySelector(".today a"); if (!link) return null;
      const progress = [...document.querySelectorAll(".progress p")].map((p) => p.querySelector("strong")?.innerText ?? "");
      return { story: link.getAttribute("href").split("/").pop(), done: !!document.querySelector(".today .read"),
        streak: Number(document.querySelector(".today .daily span")?.innerText.match(/\\d+/)?.[0] ?? 0),
        finished: Number(progress[0] ?? 0), stars: Number.parseInt(progress[1] ?? "0"), wide: document.documentElement.scrollWidth > innerWidth };
    })()`, "today's story");
  };

  /** Reads every page with its sound, then answers the quiz. Returns the score and what was heard, if spoken. */
  // "Read again" is always the last button, so the one that moves on is just before it.
  const read = async (id, right, aloud) => {
    const story = stories[id];
    // The book opens in the app's language, so use the one the story was written in.
    await run(`localStorage.setItem("talekeeper-setup", JSON.stringify({ ...JSON.parse(localStorage.getItem("talekeeper-setup") ?? "{}"), language: ${JSON.stringify(story.language)} }))`);
    await open(`/read/${id}`);
    await until("document.querySelector('.controls') && document.querySelector('audio').readyState > 1", "the first page");
    await wait(300);
    await click(".controls .listen");
    for (let page = 0; page < story.pages.length; page++) {
      await until(`document.querySelector('.count')?.innerText === "${page + 1} / ${story.pages.length}" && document.querySelector('audio').currentTime > 0.2`, `${id} page ${page + 1} to play`);
      await click(".controls button", -1);
    }
    let heard = "";
    const asked = storyCheck(id, story.quiz);
    for (const [i, { question, answerIndex }] of asked.entries()) {
      await until(`document.querySelector('#quiz-question')?.innerText === ${JSON.stringify(question)}`, `question ${i + 1}`);
      if (aloud && i === asked.length - 1) {
        await run(`{ const send = fetch; window.fetch = async (...a) => { const r = await send(...a); if (String(a[0]).includes("/answer")) window.reply = await r.clone().json(); return r; }; }`);
        await click("section button.button", -2);
        await wait(4000);
        await click("section button.button", -2);
        const reply = await until("window.reply", "the spoken answer");
        assert.equal(reply.option, answerIndex, `spoken answer, reply was ${JSON.stringify(reply)}`);
        heard = reply.heard;
      } else await click("section button[data-selected]", i < right ? answerIndex : (answerIndex + 1) % 3);
      await until("document.querySelector('#quiz-feedback').innerText", "the answer to be marked");
      await click("section button.button", -2);
    }
    const score = await until("document.querySelector('section h2')?.innerText.match(/\\d \\/ \\d/)?.[0]", "the score");
    return { score, heard };
  };

  let streak = 0, missed = false;
  const best = {};
  const rows = [];
  const readOn = {};
  for (const [day, right] of plan) {
    await setDay(day);
    const before = await home();
    assert.equal(before.done, false, `${day}: today's story starts unread`);
    assert.equal(before.wide, false, `${day}: no sideways scroll`);
    assert.equal(before.streak, missed ? 0 : streak, `${day}: streak before reading`);
    // The story should be one never read, or else the one read longest ago.
    const oldest = Object.keys(stories).map((id) => readOn[id] ?? "").sort()[0];
    assert.equal(readOn[before.story] ?? "", oldest, `${day}: today's story is the one read longest ago`);
    if (right === null) {
      rows.push([day, "Did not read", "", "", before.streak, before.streak, before.finished, before.stars]);
      missed = true;
      continue;
    }
    const aloud = !!spoken && day === "2026-12-28";
    const { score, heard } = await read(before.story, right, aloud);
    assert.equal(score, `${right + 2} / 4`, `${day}: stars for this story`);
    streak = missed ? 1 : streak + 1;
    missed = false;
    readOn[before.story] = day;
    best[before.story] = Math.max(best[before.story] ?? 0, right + 2);

    const after = await home();
    const scores = Object.values(best);
    assert.deepEqual([after.story, after.done, after.streak, after.finished, after.stars, after.wide],
      [before.story, true, streak, scores.length, scores.reduce((a, b) => a + b), false], `${day}: home screen after reading`);
    rows.push([day, stories[before.story].title, score, heard ? `tap, last one spoken: "${heard}"` : "tap", before.streak, after.streak, after.finished, after.stars]);
  }

  // Each main screen shows the chosen language only. Text marked as another language, like a story, a language's name or the sample label, is allowed.
  const mixed = (code) => run(`(() => {
    const wrong = { "en-IN": /[\\u0900-\\u0963\\u0966-\\u097f\\u0c80-\\u0cff]/, "hi-IN": /[A-Za-z]{2}|[\\u0c80-\\u0cff]/, "kn-IN": /[A-Za-z]{2}|[\\u0900-\\u0963\\u0966-\\u097f]/ }["${code}"];
    const found = [], all = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (all.nextNode()) {
      const at = all.currentNode.parentElement, text = all.currentNode.data.trim();
      if (at.closest("[lang]").lang !== "${code}" || at.closest("script, style, option, nextjs-portal") || !at.getClientRects().length) continue;
      if (wrong.test(text.replace(/TaleKeeper|WhatsApp|OpenAI|image generator|Sarvam|Google/g, ""))) found.push(text);
    }
    return document.documentElement.lang === "${code}" ? found.join(" | ") : "the page is in " + document.documentElement.lang;
  })()`);
  for (const code of ["en-IN", "hi-IN", "kn-IN"]) {
    await run(`localStorage.setItem("talekeeper-setup", '{"language":"${code}"}')`);
    for (const path of ["/", "/?shelf#books", "/?progress#progress", "/record", "/record?invite=1&lang=" + code, "/parents", "/setup", "/no-such-page", "/read/punyakoti", "/read/sher-aur-khargosh#quiz"]) {
      await open(path);
      await until("document.querySelector('main') && !document.querySelector('.reader[inert]')", path);
      await wait(400);
      assert.equal(await mixed(code), "", `${path} in ${code}: only one language`);
      if (!path.endsWith("#quiz")) continue;
      for (let question = 0; question < 2; question++) {
        await click("section button[data-selected]", 0);
        await until("document.querySelector('#quiz-feedback').innerText", "the answer to be marked");
        assert.equal(await mixed(code), "", `answer ${question + 1} in ${code}: only one language`);
        await click("section button.button", -2);
        await wait(300);
      }
      assert.equal(await mixed(code), "", `stars screen in ${code}: only one language`);
    }
  }

  console.log(`${samples} sample stories, ${site}\n`);
  console.log("| Date | Today's story | Stars earned | Answered by | Streak before | Streak after | Stories finished | Stars |\n|---|---|---|---|---|---|---|---|");
  for (const row of rows) console.log(`| ${row.join(" | ")} |`);
  console.log("\nEvery main screen shows one language only, in English, Hindi and Kannada");
  console.log("All days passed");
} catch (error) {
  console.error("FAIL", error.message);
  process.exitCode = 1;
} finally {
  socket?.close();
  const stopped = new Promise((done) => browser.once("exit", done));
  if (browser.exitCode === null) { browser.kill(); await stopped; }
  await rm(profile, { recursive: true, force: true, maxRetries: 5 });
}
