import type { StorageMode } from "./recording";

/** Vercel Blob when connected, the .data folder during local development, otherwise nothing. */
export function storageMode(): StorageMode {
  // Vercel connects new stores with BLOB_STORE_ID and a short-lived sign-in. Older ones use a token.
  if (process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  return process.env.NODE_ENV === "development" ? "local" : "none";
}
