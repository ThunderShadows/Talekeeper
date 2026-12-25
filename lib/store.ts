import "server-only";
import { get, put } from "@vercel/blob";
import { mkdir, readFile, writeFile } from "node:fs/promises";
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
