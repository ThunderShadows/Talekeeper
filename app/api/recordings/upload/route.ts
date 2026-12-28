import { issueSignedToken, list, type ListBlobResultBlob } from "@vercel/blob";
import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { after } from "next/server";
import { cleanUp } from "@/lib/clean-up";
import { currentLimit } from "@/lib/limits";
import { ENDINGS, EXTENSIONS, MAX_BYTES } from "@/lib/recording";

// Going over Vercel Blob's free 1 GB locks us out for 30 days, so new uploads stop well before that.
const STORE_LIMIT_BYTES = 700 * 1024 * 1024;

const UPLOAD_NAME = new RegExp(`^recordings/recording\\.(?:${ENDINGS})$`);

/** Lists the store to add up its size. The same list shows what was abandoned, so clearing that up needs no extra listing. */
async function storeIsFull() {
  const files: ListBlobResultBlob[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ cursor, limit: 1000 });
    files.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  // Runs after the reply, so nobody waits for it, and a failure can't stop their recording.
  after(() => cleanUp(files).catch((error) => console.error("Clean-up failed:", error)));
  return files.reduce((sum, file) => sum + file.size, 0) > STORE_LIMIT_BYTES;
}

/** Today's limit, if it is reached. Asked just before an upload, because it can be reached while someone is recording. */
export const GET = async () => Response.json({ limit: await currentLimit() }, { headers: { "Cache-Control": "no-store" } });

/** Gives the phone a short-lived permission to upload one recording straight to Vercel Blob. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as HandleUploadPresignedBody;
    const result = await handleUploadPresigned({
      request,
      body,
      // Only used to check "upload finished" messages, which we don't ask for. Older stores don't have this key.
      webhookPublicKey: process.env.BLOB_WEBHOOK_PUBLIC_KEY || "not-used",
      getSignedToken: async (pathname) => {
        if (!UPLOAD_NAME.test(pathname)) throw new Error("Unexpected file name");
        if (await currentLimit()) throw new Error("Daily limit reached");
        if (await storeIsFull()) throw new Error("Storage is nearly full");
        const token = await issueSignedToken({
          pathname,
          operations: ["put"],
          allowedContentTypes: Object.keys(EXTENSIONS),
          maximumSizeInBytes: MAX_BYTES,
          validUntil: Date.now() + 10 * 60 * 1000,
        });
        return { token, urlOptions: { addRandomSuffix: true } };
      },
    });
    return Response.json(result);
  } catch (error) {
    console.error("Recording upload refused:", error);
    return Response.json({ error: "Upload refused" }, { status: 400 });
  }
}
