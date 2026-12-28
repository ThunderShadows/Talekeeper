import { type User, GoogleAuthProvider, connectAuthEmulator, deleteUser, getAuth, onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { collection, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore, runTransaction, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore/lite";
import { CHILD_IDS, type Child, NOTHING, type Progress, join, pack, phoneChild, phoneProgress, putOnPhone, setPhoneChild, unpack } from "./profiles";
import { type SetupLanguage, cleanAnswers } from "./setup";

// Loaded only on the parents page, or on a phone that saves a child's profile. Nobody else downloads it.
// These settings are public by design. firestore.rules is what protects the data.
const app = initializeApp({
  apiKey: "AIzaSyCqmr7znNANd0Y46i0fgI8OStHNWZF7h4g",
  authDomain: "talekeeper-457a4.firebaseapp.com",
  projectId: "talekeeper-457a4",
  appId: "1:863483303262:web:9eba4e2d580ecfe7fa6bcf",
});
const auth = getAuth(app);
const db = getFirestore(app);
if (process.env.NEXT_PUBLIC_FIREBASE_EMULATOR) {
  connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}

const provider = new GoogleAuthProvider(); // Asks for email and basic profile only.
provider.setCustomParameters({ prompt: "select_account" });

const parentDoc = (uid: string) => doc(db, "parents", uid);
const childDoc = (uid: string, id: string) => doc(db, "parents", uid, "children", id);

export type Parent = User;
export const watchParent = (change: (parent: Parent | null) => void) => onAuthStateChanged(auth, change);
let signedInAt = 0;
export const signIn = async () => { await signInWithPopup(auth, provider); signedInAt = Date.now(); };
export const leave = () => signOut(auth);

export const hasAgreed = async (uid: string) => (await getDoc(parentDoc(uid))).exists();
export const agree = (uid: string) => setDoc(parentDoc(uid), { agreedAt: serverTimestamp() });

export async function children(uid: string): Promise<Child[]> {
  return (await getDocs(collection(db, "parents", uid, "children"))).docs.map((one) => {
    const { key, name, age, data } = one.data();
    const { progress, languages } = unpack(data);
    // The age group is saved beside the reading. A phone that has none of its own uses it.
    return { id: one.id, key: String(key), name: String(name), ...(age && { age: String(age) }), languages, progress: { ...progress, likes: cleanAnswers({ age }) }, saved: String(data) };
  });
}

/** Adds this phone's reading so far to a new child, and links the phone to them. */
export async function addChild(uid: string, name: string, age: string | undefined, languages: SetupLanguage[], progress: Progress) {
  const key = crypto.randomUUID();
  // Looks for a free place as it saves, so two phones adding a child at once can't overwrite each other.
  const save = () => runTransaction(db, async (now) => {
    for (const id of CHILD_IDS) {
      if ((await now.get(childDoc(uid, id))).exists()) continue;
      now.set(childDoc(uid, id), { key, name, ...(age && { age }), data: pack(progress, languages), savedAt: serverTimestamp() });
      return id;
    }
    throw new Error("No room for another child");
  });
  // When another phone has just taken the place, the database's rules can refuse the save before the transaction tries again.
  const id = await save().catch((error) => { if (error?.code !== "permission-denied") throw error; return save(); });
  setPhoneChild({ parent: uid, id, key });
}

/**
 * Joins this phone's reading with the linked child's saved profile.
 * If that child was deleted on another phone, their reading is cleared here too, so it can't reach another child. */
export async function sync(): Promise<void> {
  const link = phoneChild();
  await auth.authStateReady();
  if (!link || auth.currentUser?.uid !== link.parent) return;
  const child = (await children(link.parent)).find(({ id, key }) => id === link.id && key === link.key);
  if (!child) { putOnPhone(NOTHING); return setPhoneChild(null); }
  const before = phoneProgress();
  const progress = join(child.progress, before);
  // An update, not a save, and with the key: the database refuses it if the child has just been deleted or replaced.
  const data = pack(progress, child.languages);
  if (data !== child.saved) await updateDoc(childDoc(link.parent, child.id), { key: child.key, data, savedAt: serverTimestamp() });
  if (JSON.stringify(progress) !== JSON.stringify(before)) putOnPhone(progress);
}

/**
 * Signs out a parent who doesn't agree, and removes their sign-in record, so we don't keep their email.
 * If they have agreed on another phone, it only signs out. It never touches a child's data.
 */
export async function decline(parent: Parent) {
  if (!(await hasAgreed(parent.uid))) await deleteUser(parent).catch(() => {}); // Too old a sign-in can't be deleted.
  await signOut(auth);
}

/**
 * Deletes everything: each child, the parent's agreement, and the sign-in itself.
 * Firebase only deletes a recent sign-in, so Google asks again first. If the parent closes that window, nothing is deleted.
 */
export async function deleteEverything(parent: Parent) {
  if (Date.now() - signedInAt > 3 * 60_000) await reauthenticateWithPopup(parent, provider);
  await deleteSaved(parent.uid);
  await deleteUser(parent);
}

/** Clears every child's place and the agreement in one step, so another phone can't save a child in between. */
export function deleteSaved(uid: string, store = db) {
  const all = writeBatch(store);
  for (const id of CHILD_IDS) all.delete(doc(store, "parents", uid, "children", id));
  return all.delete(doc(store, "parents", uid)).commit();
}

/** Deletes this child only. If another phone has already given their place to a new child, the key differs and nothing is deleted. */
export const deleteChild = (uid: string, { id, key }: Pick<Child, "id" | "key">, store = db) => runTransaction(store, async (now) => {
  const place = doc(store, "parents", uid, "children", id);
  if ((await now.get(place)).data()?.key === key) now.delete(place);
});
