import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { EXTENSIONS, MAX_BYTES, baseType } from "@/lib/recording";
import { storageMode } from "@/lib/storage-mode";

/** Local development only: saves a recording in .data/ when Vercel Blob is not connected. */
export async function POST(request: Request) {
  if (storageMode() !== "local") return new Response(null, { status: 404 });
  const extension = EXTENSIONS[baseType(request.headers.get("content-type") ?? "")];
  const bytes = Buffer.from(await request.arrayBuffer());
  if (!extension || bytes.length === 0 || bytes.length > MAX_BYTES) {
    return Response.json({ error: "Upload refused" }, { status: 400 });
  }
  const name = `recording-${randomUUID()}.${extension}`;
  await mkdir(".data/recordings", { recursive: true });
  await writeFile(`.data/recordings/${name}`, bytes);
  return Response.json({ url: `local:${name}` });
}
