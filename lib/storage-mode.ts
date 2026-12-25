import type { StorageMode } from "./recording";

/** Vercel Blob when connected, the .data folder during local development, otherwise nothing. */
export function storageMode(): StorageMode {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  return process.env.NODE_ENV === "development" ? "local" : "none";
}
