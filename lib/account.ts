import { type User, GoogleAuthProvider, connectAuthEmulator, deleteUser, getAuth, onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, serverTimestamp, setDoc, updateDoc } from "firebase/firestore/lite";
import { CHILD_IDS, type Child, NOTHING, type Progress, join, parseProgress, phoneChild, phoneProgress, putOnPhone, setPhoneChild } from "./profiles";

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
    return { id: one.id, key: String(key), name: String(name), ...(age && { age: String(age) }), progress: parseProgress(data) };
  });
}

/** Adds this phone's reading so far to a new child, and links the phone to them. */
export async function addChild(uid: string, taken: Child[], name: string, age: string | undefined, progress: Progress) {
  const id = CHILD_IDS.find((one) => !taken.some((child) => child.id === one));
  if (!id) throw new Error("No room for another child");
  const key = crypto.randomUUID();
  await setDoc(childDoc(uid, id), { key, name, ...(age && { age }), data: JSON.stringify(progress), savedAt: serverTimestamp() });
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
  if (JSON.stringify(progress) !== JSON.stringify(child.progress)) await updateDoc(childDoc(link.parent, child.id), { key: child.key, data: JSON.stringify(progress), savedAt: serverTimestamp() });
  if (JSON.stringify(progress) !== JSON.stringify(before)) putOnPhone(progress);
}

/**
 * Deletes everything: each child, the parent's agreement, and the sign-in itself.
 * Firebase only deletes a recent sign-in, so Google asks again first. If the parent closes that window, nothing is deleted.
 */
export async function deleteEverything(parent: Parent) {
  if (Date.now() - signedInAt > 3 * 60_000) await reauthenticateWithPopup(parent, provider);
  for (const { id } of await children(parent.uid)) await deleteDoc(childDoc(parent.uid, id));
  await deleteDoc(parentDoc(parent.uid));
  await deleteUser(parent);
}
export const deleteChild = (uid: string, id: string) => deleteDoc(childDoc(uid, id));
