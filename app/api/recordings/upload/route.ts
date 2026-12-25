import { list } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { currentLimit } from "@/lib/limits";
import { EXTENSIONS, MAX_BYTES } from "@/lib/recording";

// Going over Vercel Blob's free 1 GB locks us out for 30 days, so new uploads stop well before that.
const STORE_LIMIT_BYTES = 700 * 1024 * 1024;

async function storeIsFull() {
  let total = 0;
  let cursor: string | undefined;
  do {
    const page = await list({ cursor, limit: 1000 });
    total += page.blobs.reduce((sum, blob) => sum + blob.size, 0);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return total > STORE_LIMIT_BYTES;
}

/** Gives the phone a short-lived permission to upload one recording straight to Vercel Blob. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as HandleUploadBody;
    const result = await handleUpload({
      request,
      body,
      onBeforeGenerateToken: async (pathname) => {
        if (!/^recordings\/recording\.[a-z0-9]{2,4}$/.test(pathname)) throw new Error("Unexpected file name");
        if (await currentLimit()) throw new Error("Daily limit reached");
        if (await storeIsFull()) throw new Error("Storage is nearly full");
        return {
          allowedContentTypes: Object.keys(EXTENSIONS),
          maximumSizeInBytes: MAX_BYTES,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60 * 1000,
        };
      },
    });
    return Response.json(result);
  } catch (error) {
    console.error("Recording upload refused:", error);
    return Response.json({ error: "Upload refused" }, { status: 400 });
  }
}
