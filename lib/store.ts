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
  if (storageMode() === "blob") await del(names);
  else await Promise.all(names.map((name) => rm(path.join(".data", name), { force: true })));
}

let localQueue: Promise<unknown> = Promise.resolve();

/**
 * Changes a stored JSON file safely when several requests do it at once.
 * With Blob, the write only succeeds if nobody changed the file since we read it. Otherwise we read again.
 */
export async function updateJson<T>(name: string, empty: T, change: (value: T) => T): Promise<void> {
  if (storageMode() !== "blob") {
    const turn = localQueue.then(async () => writeJson(name, change((await readJson<T>(name)) ?? empty)));
    localQueue = turn.catch(() => {});
    return turn;
  }
  for (let attempt = 0; attempt < 8; attempt++) {
    const found = await get(name, { access: "public", useCache: false });
    const current = found?.stream ? ((await new Response(found.stream).json()) as T) : null;
    const text = JSON.stringify(change(current ?? empty));
    const options = { access: "public", contentType: "application/json", cacheControlMaxAge: 60 } as const;
    try {
      await put(name, text, found ? { ...options, ifMatch: found.blob.etag } : options);
      return;
    } catch (error) {
      // A first write fails if another request created the file a moment earlier.
      const lostRace = error instanceof BlobPreconditionFailedError || (!found && (await get(name, { access: "public", useCache: false })) !== null);
      if (!lostRace) throw error;
      await new Promise((resolve) => setTimeout(resolve, 50 + Math.random() * 200 * (attempt + 1)));
    }
  }
  throw new Error(`Could not update ${name}: too many requests at once`);
}
