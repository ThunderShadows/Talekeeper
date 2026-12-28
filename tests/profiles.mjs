// The rules tests need Firebase's local emulator, and are skipped without it:
// npx firebase-tools emulators:exec --only firestore --project demo-talekeeper "npm test"
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({ resolve: (name, context, next) => next(name.startsWith("./") && context.parentURL?.endsWith(".ts") ? name + ".ts" : name, context) });
const { NOTHING, join, pack, unpack, phoneChild, phoneProgress, putOnPhone, setPhoneChild } = await import("../lib/profiles.ts");

const saved = new Map();
globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value), removeItem: (key) => saved.delete(key) };
const one = (first, best, measures = "remember") => ({ measures, first, best });
const phone = { days: { "2026-12-27": ["a"] }, results: { a: { asked: [one(true, true), one(false, false)] } }, likes: { stories: ["funny"] } };
const online = { days: { "2026-12-26": ["b"], "2026-12-27": ["b"] }, results: { a: { asked: [one(false, false), one(false, true)] }, b: { asked: [], floor: 3 } }, likes: { age: "6-8" } };

test("two phones join without losing or repeating anything", () => {
  const both = join(online, phone);
  assert.deepEqual(both.days, { "2026-12-26": ["b"], "2026-12-27": ["b", "a"] });
  assert.deepEqual(both.results.a.asked, [one(false, true), one(false, true)], "the earlier first try and the best answers");
  assert.deepEqual(both.results.b, { asked: [], floor: 3 });
  assert.deepEqual(both.likes, { age: "6-8", stories: ["funny"] });
  assert.deepEqual(join(both, phone), both, "again changes nothing");
  assert.deepEqual(join(NOTHING, phone), phone);
  assert.deepEqual(join(phone, NOTHING), phone);
});

test("switching child replaces the reading but keeps the shelf and menu language", () => {
  saved.set("talekeeper-shelf", "[1]");
  saved.set("talekeeper-setup", '{"language":"kn-IN","nickname":"Old","finished":true,"stories":["animals"]}');
  saved.set("talekeeper-tomorrow", "x");
  putOnPhone(phone);
  assert.deepEqual(phoneProgress(), phone);
  assert.equal(saved.get("talekeeper-shelf"), "[1]");
  assert.deepEqual(JSON.parse(saved.get("talekeeper-setup")), { stories: ["funny"], language: "kn-IN", finished: true });
  assert.equal(saved.has("talekeeper-tomorrow"), false);
  putOnPhone(NOTHING);
  assert.deepEqual(phoneProgress(), NOTHING);
});

test("damaged profiles and links are harmless", () => {
  for (const bad of [undefined, "", "{", "null", "7", '{"days":5,"results":[1],"languages":["xx",7]}']) assert.deepEqual(unpack(bad), { progress: NOTHING, languages: [] }, String(bad));
  setPhoneChild({ parent: "p", id: "2", key: "k" });
  assert.deepEqual(phoneChild(), { parent: "p", id: "2", key: "k" });
  saved.set("talekeeper-child", '{"parent":"p","id":"99","key":"k"}');
  assert.equal(phoneChild(), null);
  setPhoneChild(null);
  assert.equal(phoneChild(), null);
});

test("only the reading and the languages go online, never the story choices", () => {
  const online = pack(phone, ["kn-IN", "en-IN"]);
  assert.deepEqual(Object.keys(JSON.parse(online)), ["days", "results", "languages"]);
  assert.deepEqual(unpack(online), { progress: { ...phone, likes: {} }, languages: ["kn-IN", "en-IN"] });
  assert.deepEqual(unpack(JSON.stringify(phone)).progress.likes, {}, "an older profile's choices are dropped");
});

test("the database lets a parent reach only their own children, after agreeing", { skip: !process.env.FIRESTORE_EMULATOR_HOST && "needs the Firebase emulator" }, async () => {
  const { initializeApp, setLogLevel } = await import("firebase/app");
  setLogLevel("silent"); // Refusals are expected here.
  const { collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, serverTimestamp, setDoc, updateDoc } = await import("firebase/firestore/lite");
  const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(":");
  const as = (uid, provider = "google.com") => {
    const db = getFirestore(initializeApp({ projectId: "demo-talekeeper", apiKey: "x" }, `${uid}-${provider}`));
    connectFirestoreEmulator(db, host, Number(port), uid ? { mockUserToken: { sub: uid, firebase: { sign_in_provider: provider } } } : {});
    return db;
  };
  const [asha, other, stranger, guest] = [as("asha"), as("other"), as(""), as("asha", "anonymous")];
  const parent = (db, uid = "asha") => doc(db, "parents", uid);
  const child = (db, id = "1", uid = "asha") => doc(db, "parents", uid, "children", id);
  const key = crypto.randomUUID();
  const good = { key, name: "Test", age: "6-8", data: "{}", savedAt: serverTimestamp() };
  const no = (work, why) => assert.rejects(work, { code: "permission-denied" }, why);

  await no(setDoc(child(asha), good), "before agreeing");
  await no(setDoc(parent(asha), { agreedAt: serverTimestamp(), phone: "1" }), "nothing extra about the parent");
  await no(setDoc(parent(asha), { agreedAt: new Date(0) }), "a made-up time");
  await setDoc(parent(asha), { agreedAt: serverTimestamp() });
  await setDoc(child(asha), good);
  assert.equal((await getDoc(child(asha))).data().name, "Test");
  for (const [who, db] of Object.entries({ other, stranger, guest })) {
    await no(getDoc(child(db)), `${who} reading`);
    await no(getDocs(collection(db, "parents", "asha", "children")), `${who} listing`);
    await no(getDocs(collection(db, "parents")), `${who} listing parents`);
    await no(setDoc(child(db), good), `${who} writing`);
    await no(deleteDoc(child(db)), `${who} deleting`);
  }
  for (const [why, bad] of Object.entries({ "short key": { ...good, key: "1" }, extra: { ...good, school: "x" }, age: { ...good, age: "7" }, name: { ...good, name: "" }, "long name": { ...good, name: "x".repeat(31) }, "too much": { ...good, data: "x".repeat(200_001) } })) await no(setDoc(child(asha), bad), why);
  await no(setDoc(child(asha, "7"), good), "a seventh child");
  // Another phone may still hold a child who was deleted, or whose place a new child took.
  const late = () => updateDoc(child(asha), { key, data: '{"days":{}}', savedAt: serverTimestamp() });
  await late();
  await deleteDoc(child(asha));
  await assert.rejects(late, "a deleted child isn't brought back");
  assert.equal((await getDoc(child(asha))).exists(), false);
  await setDoc(child(asha), { ...good, key: crypto.randomUUID(), name: "New" });
  await no(late(), "a deleted child's reading can't reach the new child");
  assert.equal((await getDoc(child(asha))).data().data, "{}");
  const { deleteChild, deleteSaved } = await import("../lib/account.ts");
  await deleteChild("asha", { id: "1", key }, asha);
  assert.equal((await getDoc(child(asha))).data()?.name, "New", "an old delete question can't remove the new child (#229)");
  await deleteChild("asha", { id: "1", key: (await getDoc(child(asha))).data().key }, asha);
  assert.equal((await getDoc(child(asha))).exists(), false);
  for (const id of ["1", "2", "6"]) await setDoc(child(asha, id), good);
  await no(deleteSaved("asha", other), "another parent deleting everything");
  await deleteSaved("asha", asha);
  assert.equal((await getDocs(collection(asha, "parents", "asha", "children"))).size, 0, "every place is cleared, whichever are in use");
  assert.equal((await getDoc(parent(asha))).exists(), false);
  await no(setDoc(child(asha), good), "after the agreement is gone");
});
