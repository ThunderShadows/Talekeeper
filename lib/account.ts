import { type User, GoogleAuthProvider, connectAuthEmulator, deleteUser, getAuth, onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, serverTimestamp, setDoc } from "firebase/firestore/lite";
import { CHILD_IDS, type Child, type Progress, join, parseProgress, phoneChild, phoneProgress, putOnPhone, setPhoneChild } from "./profiles";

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
export const signIn = () => signInWithPopup(auth, provider);
export const leave = () => signOut(auth);

export const hasAgreed = async (uid: string) => (await getDoc(parentDoc(uid))).exists();
export const agree = (uid: string) => setDoc(parentDoc(uid), { agreedAt: serverTimestamp() });

export async function children(uid: string): Promise<Child[]> {
  return (await getDocs(collection(db, "parents", uid, "children"))).docs.map((one) => {
    const { name, age, data } = one.data();
    return { id: one.id, name: String(name), ...(age && { age: String(age) }), progress: parseProgress(data) };
  });
}

export const saveChild = (uid: string, { id, name, age, progress }: Child) =>
  setDoc(childDoc(uid, id), { name, ...(age && { age }), data: JSON.stringify(progress), savedAt: serverTimestamp() });

/** Adds this phone's reading so far to a new child, and links the phone to them. */
export async function addChild(uid: string, taken: Child[], name: string, age: string | undefined, progress: Progress) {
  const id = CHILD_IDS.find((one) => !taken.some((child) => child.id === one));
  if (!id) throw new Error("No room for another child");
  await saveChild(uid, { id, name, age, progress });
  setPhoneChild({ parent: uid, id });
}

/** Joins this phone's reading with the linked child's saved profile. A child deleted on another phone is never brought back. */
export async function sync(): Promise<void> {
  const link = phoneChild();
  await auth.authStateReady();
  if (!link || auth.currentUser?.uid !== link.parent) return;
  const child = (await children(link.parent)).find(({ id }) => id === link.id);
  if (!child) return setPhoneChild(null);
  const before = phoneProgress();
  const progress = join(child.progress, before);
  if (JSON.stringify(progress) !== JSON.stringify(child.progress)) await saveChild(link.parent, { ...child, progress });
  if (JSON.stringify(progress) !== JSON.stringify(before)) putOnPhone(progress);
}

/** Deletes everything: each child, the parent's agreement, and the sign-in itself. */
export async function deleteEverything(parent: Parent) {
  for (const { id } of await children(parent.uid)) await deleteDoc(childDoc(parent.uid, id));
  await deleteDoc(parentDoc(parent.uid));
  try { await deleteUser(parent); } catch (error) {
    if ((error as { code?: string }).code !== "auth/requires-recent-login") throw error;
    await reauthenticateWithPopup(parent, provider); // Google asks again after a while, to be sure it's them.
    await deleteUser(parent);
  }
}
export const deleteChild = (uid: string, id: string) => deleteDoc(childDoc(uid, id));
