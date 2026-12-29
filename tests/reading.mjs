// Node 22.18+  node --test tests/reading.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { readdir } from "node:fs/promises";
import { interest, suits } from "../lib/genres.ts";
import { indianDate, loadPick, loadReading, markRead, nextStory, parsePick, parseReading, pickForTomorrow, readingStreak, savePick, storiesFinished, todaysStory, tomorrowsChoices, flameSize } from "../lib/reading.ts";

const stories = [{ id: "a" }, { id: "b" }, { id: "c" }];
const pick = (days, today) => todaysStory(stories, days, today)?.id;

test("unread stories come first, then the one read longest ago", () => {
  assert.equal(pick({}, "2026-12-25"), "a");
  assert.equal(pick({ "2026-12-24": ["a"] }, "2026-12-25"), "b");
  assert.equal(pick({ "2026-12-22": ["b"], "2026-12-23": ["a"], "2026-12-24": ["c"] }, "2026-12-25"), "b");
  assert.equal(pick({ "2026-12-20": ["a"], "2026-12-22": ["b"], "2026-12-23": ["a"], "2026-12-24": ["c"] }, "2026-12-25"), "b");
  assert.equal(todaysStory([], {}, "2026-12-25"), undefined);
});

test("today's story does not change after it is finished", () => {
  assert.equal(pick({ "2026-12-25": ["a"] }, "2026-12-25"), "a");
  assert.equal(pick({ "2026-12-25": ["a", "b"] }, "2026-12-25"), "a");
});

test("a family story added after today's is finished waits until tomorrow", () => {
  const days = { "2026-12-25": ["gone", "b", "a"] };
  const withFamily = [{ id: "family" }, ...stories];
  assert.equal(todaysStory(withFamily, days, "2026-12-25").id, "b");
  assert.equal(todaysStory(withFamily, days, "2026-12-26").id, "family");
  assert.equal(todaysStory(withFamily, {}, "2026-12-25").id, "family");
});

test("reading saved under a later date, from a wrong clock, is ignored", () => {
  assert.equal(pick({ "2027-05-01": ["a"] }, "2026-12-25"), "a");
});

test("the day changes at midnight in India", () => {
  assert.equal(indianDate(new Date("2026-12-25T18:29:59Z")), "2026-12-25");
  assert.equal(indianDate(new Date("2026-12-25T18:30:00Z")), "2026-12-26");
});

test("damaged saved data is ignored", () => {
  for (const saved of ["", "{", "null", "7", '{"2026-12-25":"a"}']) assert.deepEqual(parseReading(saved), {});
});

test("finishing is saved once, and blocked storage is not an error", () => {
  const saved = new Map();
  globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) };
  markRead("a"); markRead("a"); markRead("b");
  assert.deepEqual(parseReading(loadReading()), { [indianDate()]: ["a", "b"] });
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.equal(loadReading(), "");
  markRead("a");
});

test("the streak grows each day, waits for today, and resets after a missed day", () => {
  const days = { "2026-12-30": ["a"], "2026-12-31": ["b"], "2027-01-01": ["a", "c"] };
  assert.equal(readingStreak({}, "2027-01-01"), 0);
  assert.equal(readingStreak({ "2027-01-01": ["a"] }, "2027-01-01"), 1);
  assert.equal(readingStreak(days, "2027-01-01"), 3);
  assert.equal(readingStreak(days, "2027-01-02"), 3); // Not read yet today.
  assert.equal(readingStreak(days, "2027-01-03"), 0); // Missed 2 January.
  assert.equal(readingStreak({ ...days, "2027-01-03": ["a"] }, "2027-01-03"), 1);
});

test("a story read twice counts as one finished story", () => {
  assert.equal(storiesFinished({}), 0);
  assert.equal(storiesFinished({ "2026-12-24": ["a"], "2026-12-25": ["a", "b"] }), 2);
});

const samples = (await readdir("seed/storybooks")).sort().map((id) => ({ id, sample: true }));
const likes = (...liked) => (story) => suits(story, liked);

const firstOf = (kind) => samples.find((story) => suits(story, [kind])).id;

test("a favourite kind comes first, but only among stories read equally long ago", () => {
  assert.equal(todaysStory(samples, {}, "2026-12-27", null, likes("funny")).id, firstOf("funny"));
  assert.equal(todaysStory(samples, {}, "2026-12-27", null, likes("family")).id, firstOf("family"));
  assert.notEqual(todaysStory(samples, { "2026-12-26": [firstOf("funny")] }, "2026-12-27", null, likes("funny")).id, firstOf("funny"));
  const family = [{ id: "nani", sample: false }, ...samples];
  assert.equal(todaysStory(family, {}, "2026-12-27", null, likes("funny")).id, "nani");
});

test("every sample has a kind, and without setup or with only magic the order is as before", () => {
  for (const story of samples) assert.ok(suits(story, ["animals", "funny", "adventure", "family", "bedtime"]), story.id);
  for (const liked of [[], ["magic"]]) {
    const days = {};
    for (let day = 1; day <= 12; day++) {
      const today = `2027-01-${String(day).padStart(2, "0")}`;
      const story = todaysStory(samples, days, today, null, likes(...liked));
      assert.equal(story.id, samples[(day - 1) % samples.length].id);
      days[today] = [story.id];
    }
  }
});

test("a pick waits for the next day in India, stays until it is read, then is over", () => {
  const pick = { id: "c", on: "2026-12-26" };
  const on = (days, today) => todaysStory(stories, days, today, pick).id;
  assert.equal(on({}, "2026-12-26"), "a", "not on the day it was picked");
  assert.equal(on({ "2026-12-26": ["a"] }, "2026-12-27"), "c");
  assert.equal(on({ "2026-12-26": ["a", "c"] }, "2026-12-27"), "c", "picking a story read earlier that day still counts");
  assert.equal(on({ "2026-12-26": ["a"] }, "2026-12-29"), "c", "a day away doesn't lose it");
  assert.equal(on({ "2026-12-26": ["a"], "2026-12-27": ["c"] }, "2026-12-27"), "c");
  assert.equal(on({ "2026-12-26": ["a"], "2026-12-27": ["c"] }, "2026-12-28"), "b");
  assert.equal(on({ "2026-12-27": ["b"] }, "2026-12-27"), "b", "a story finished today stays");
  assert.equal(todaysStory(stories, {}, "2026-12-27", { id: "gone", on: "2026-12-26" }).id, "a");
  assert.equal(todaysStory(stories, {}, "2026-12-27", { id: "c", on: "2027-05-01" }).id, "a", "a wrong clock is ignored");
});

test("tomorrow's first choice is what comes without picking", () => {
  const days = { "2026-12-26": ["a"] };
  const two = tomorrowsChoices(stories, days, "2026-12-26", null, () => true);
  assert.deepEqual(two.map(({ id }) => id), ["b", "c"]);
  assert.equal(todaysStory(stories, days, "2026-12-27").id, "b");
});

test("a pick is saved with today's date, and damaged or blocked storage is not an error", () => {
  const saved = new Map();
  globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) };
  assert.equal(savePick("b"), true);
  assert.deepEqual(parsePick(loadPick()), { id: "b", on: indianDate() });
  for (const bad of ["", "{", "null", "7", '{"id":"b"}', '{"id":1,"on":"x"}']) assert.equal(parsePick(bad), null);
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.equal(savePick("b"), false, "so the screen makes no promise");
  assert.equal(loadPick(), "");
});

test("the picker only promises what home will open the next day", () => {
  const five = ["a", "b", "c", "d", "e"].map((id) => ({ id }));
  const pick = { id: "b", on: "2026-12-26" };
  const days = { "2026-12-26": ["c"], "2026-12-27": ["b"], "2026-12-28": ["d", "e", "a"] };
  assert.equal(pickForTomorrow(pick, days, "2026-12-28"), undefined, "b was read on the 27th");
  assert.equal(todaysStory(five, days, "2026-12-29", pick).id, "c");
  // Every pick, on every day, against what home really opens.
  for (const id of ["a", "b", "c", "d", "e"]) for (const on of ["2026-12-26", "2026-12-27", "2026-12-28"]) {
    const promised = pickForTomorrow({ id, on }, days, "2026-12-28");
    if (promised) assert.equal(todaysStory(five, days, "2026-12-29", { id, on }).id, promised);
    const shown = tomorrowsChoices(five, days, "2026-12-28", { id, on }, () => true).map((story) => story.id);
    assert.equal(new Set(shown).size, 2);
    assert.ok(shown.includes(todaysStory(five, days, "2026-12-29", { id, on }).id), `${id} ${on}`);
  }
});

test("the feed puts family first, then chosen kinds, then kinds the child reads more", () => {
  const sample = (id) => ({ id, sample: true });
  const all = ["bandar-aur-magarmachh", "elephants-and-mice", "neela-siyar", "punyakoti", "sher-aur-khargosh"].map(sample);
  const first = (days, liked, stories = all) => todaysStory(stories, days, "2026-12-28", null, (story) => interest(story, liked, days)).id;
  assert.equal(first({}, undefined), "bandar-aur-magarmachh", "nothing known, so the usual order");
  const adventure = { "2026-12-27": ["bandar-aur-magarmachh"] };
  assert.equal(first(adventure, undefined), "sher-aur-khargosh", "an adventure was read, so the other adventure is next");
  assert.equal(first(adventure, ["funny"]), "neela-siyar", "what a parent chose comes first");
  assert.equal(first(adventure, ["funny"], [...all, { id: "ours", sample: false }]), "ours");
  const everything = { "2026-12-26": ["punyakoti"], "2026-12-27": all.map(({ id }) => id).filter((id) => id !== "punyakoti") };
  assert.equal(first(everything, ["funny"]), "punyakoti", "once all are read, the oldest still comes back");
});

test("the next story is unread today, and leaves tomorrow's pick for tomorrow", () => {
  const three = ["a", "b", "c"].map((id) => ({ id }));
  const next = (days, pick = null) => nextStory(three, days, "2026-12-28", pick, () => true)?.id;
  const pick = { id: "b", on: "2026-12-28" };
  assert.equal(next({ "2026-12-28": ["a"] }), "b");
  assert.equal(next({ "2026-12-28": ["a"] }, pick), "c");
  assert.equal(next({ "2026-12-28": ["a", "c"] }, pick), "b", "the pick is all that's left");
  assert.equal(next({ "2026-12-28": ["a", "b", "c"] }), undefined, "everything was read today");
});

test("the flame grows at 3 and 7 days in a row", () => {
  assert.deepEqual([1, 2, 3, 6, 7, 40].map(flameSize), [0, 0, 1, 1, 2, 2]);
});
