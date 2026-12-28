// Node 22.15+  node --experimental-transform-types --test tests/return-page.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { SHELF, backTo, nameOf, returnPage } from "../lib/return-page.ts";

test("Back goes only to pages the app has, or to the shelf", () => {
  for (const page of ["/", "/#family", "/#progress", "/record", "/record?invite=1&lang=hi-IN", "/parents"]) assert.equal(returnPage(page), page);
  for (const page of [null, "", "/nothing-here", "/privacy", "/setup", "/#quiz", "/read/punyakoti", "https://example.com", "constructor"]) assert.equal(returnPage(page), SHELF);
});

test("Back says where it goes", () => {
  assert.equal(backTo("/#saved")["en-IN"], "Back to Shelf");
  assert.equal(backTo("/")["hi-IN"], "वापस: आज");
  assert.equal(backTo("/record?invite=1")["en-IN"], "Back to Tell a story");
  assert.equal(nameOf("/#home"), nameOf("/"));
});
