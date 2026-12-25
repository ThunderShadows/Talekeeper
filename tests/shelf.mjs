// Node 22.18+  node --test tests/shelf.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { addToShelf, loadShelf, parseShelf } from "../lib/shelf.ts";

const story = (id) => ({ id, title: "कहानी", language: "hi-IN", teller: { name: "नानी" }, sample: false });

test("stories stay in the order they were added, once each", () => {
  const saved = new Map();
  globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) };
  for (const id of ["a", "b", "a"]) addToShelf({ ...story(id), transcript: "not kept on the shelf" });
  assert.deepEqual(parseShelf(loadShelf()), [story("a"), story("b")]);
});

test("damaged data and blocked storage are not errors", () => {
  for (const saved of ["", "{", "null", "{}", '[null, 7, {"id":"a"}]']) assert.deepEqual(parseShelf(saved), []);
  assert.deepEqual(parseShelf(JSON.stringify([{ id: "a" }, story("b")])), [story("b")]);
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  addToShelf(story("a"));
  assert.equal(loadShelf(), "");
});
