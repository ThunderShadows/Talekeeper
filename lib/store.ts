import "server-only";
import { BlobNotFoundError, BlobPreconditionFailedError, del, get, head, put } from "@vercel/blob";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { storageMode } from "./storage-mode";

/** Reads a stored file, or returns null if it does not exist. */
export async function readStored(name: string): Promise<{ bytes: Buffer<ArrayBuffer>; type: string } | null> {
  if (storageMode() === "blob") {
    const found = await get(name, { access: "public", useCache: false });
    if (!found?.stream) return null;
    return { bytes: Buffer.from(await new Response(found.stream).arrayBuffer()), type: found.blob.contentType };
  }
  try {
    return { bytes: Buffer.from(await readFile(path.join(".data", name))), type: "" };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function readJson<T>(name: string): Promise<T | null> {
  const found = await readStored(name);
  return found ? (JSON.parse(found.bytes.toString("utf8")) as T) : null;
}

/**
 * Reads a file the last step should have just saved. Slower than readJson, so use it to start a step, not to check on one.
 * Public files always come through Vercel's cache, even with `useCache: false`, and it can say "not found" for a
 * few seconds after a file is saved. So if a file seems missing, this asks the store itself, then waits for the cache.
 */
export async function readJustSaved<T>(name: string, { failIfStale = false } = {}): Promise<T | null> {
  let found = await readJson<T>(name);
  if (found || storageMode() !== "blob") return found;
  try {
    await head(name);
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
  for (let attempt = 1; !found && attempt <= 10; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    found = await readJson<T>(name);
  }
  // A save retry must not overwrite a book that exists but is still hidden by the cache.
  if (!found && failIfStale) throw new Error("Saved file is not readable yet");
  console.warn(found ? "Read after an old \"not found\":" : "Saved, but still \"not found\":", name);
  return found;
}

export async function writeJson(name: string, value: unknown) {
  const text = JSON.stringify(value);
  remembered.delete(name);
  if (storageMode() === "blob") {
    await put(name, text, { access: "public", contentType: "application/json", allowOverwrite: true, cacheControlMaxAge: 60 });
    return;
  }
  const file = path.join(".data", name);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text);
}

/** Deletes stored files. Names that don't exist are ignored. */
export async function deleteStored(names: string[]) {
  for (const name of names) remembered.delete(name);
  if (storageMode() === "blob") await del(names);
  else await Promise.all(names.map((name) => rm(path.join(".data", name), { force: true })));
}

/** The last change waiting for each file. */
const queues = new Map<string, Promise<unknown>>();

/** What this server last saved with updateJson. Reading a file straight after saving it can return an old copy for up to a minute. */
const remembered = new Map<string, { text: string; etag: string }>();
const MOST_REMEMBERED = 100;

function remember(name: string, text: string, etag: string | undefined) {
  remembered.delete(name);
  if (!etag) return;
  if (remembered.size >= MOST_REMEMBERED) remembered.delete(remembered.keys().next().value!);
  remembered.set(name, { text, etag });
}

/** Asks the store itself, not the cache, which version of a file it has. Returns null if the file doesn't exist. */
async function savedVersion(name: string) {
  try {
    return (await head(name)).etag;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

/**
 * Changes a stored JSON file safely when several requests do it at once.
 * With Blob, the write only succeeds if nobody changed the file since we read it. Otherwise we read again.
 * `change` can run more than once. One server changes a file one request at a time, so its own requests never clash.
 */
export function updateJson<T>(name: string, empty: T, change: (value: T) => T): Promise<void> {
  const turn = (queues.get(name) ?? Promise.resolve()).then(async () => {
    if (storageMode() === "blob") return updateBlob(name, empty, change);
    return writeJson(name, change((await readJson<T>(name)) ?? empty));
  });
  const settled = turn.catch(() => {}).then(() => { if (queues.get(name) === settled) queues.delete(name); });
  queues.set(name, settled);
  return turn;
}

async function updateBlob<T>(name: string, empty: T, change: (value: T) => T): Promise<void> {
  const options = { access: "public", contentType: "application/json", cacheControlMaxAge: 60 } as const;
  const last = remembered.get(name);
  if (last) {
    // Try what this server saved last. If another server has changed the file since, the store refuses it.
    let text: string | null = null;
    try {
      text = JSON.stringify(change(JSON.parse(last.text) as T));
    } catch (error) {
      if ((await savedVersion(name)) === last.etag) throw error;
    }
    try {
      if (text !== null) return remember(name, text, (await put(name, text, { ...options, ifMatch: last.etag })).etag);
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError || error instanceof BlobNotFoundError)) throw error;
    }
    remembered.delete(name);
  }
  for (let attempt = 0; attempt < 8; attempt++) {
    const found = await get(name, { access: "public", useCache: false });
    const current = found?.stream ? ((await new Response(found.stream).json()) as T) : null;
    const text = JSON.stringify(change(current ?? empty));
    try {
      return remember(name, text, (await put(name, text, found ? { ...options, ifMatch: found.blob.etag } : options)).etag);
    } catch (error) {
      // A first write fails if another request created the file a moment earlier. The cache may still call it missing.
      const lostRace = error instanceof BlobPreconditionFailedError || (!found && (await savedVersion(name)) !== null);
      if (!lostRace) throw error;
      await new Promise((resolve) => setTimeout(resolve, 50 + Math.random() * 200 * (attempt + 1)));
    }
  }
  throw new Error(`Could not update ${name}: too many requests at once`);
}
