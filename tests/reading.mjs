// Node 22.18+  node --test tests/reading.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { indianDate, loadReading, markRead, parseReading, readingStreak, storiesFinished, todaysStory } from "../lib/reading.ts";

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
