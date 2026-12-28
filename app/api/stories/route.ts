import { revalidatePath } from "next/cache";
import { isStoryId, saveStory } from "@/lib/saved";
import { storageMode } from "@/lib/storage-mode";

const short = (value: unknown) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 40) : "");

/** Saves a reviewed book with the name of the person who told it. */
export async function POST(request: Request) {
  if (storageMode() === "none") return Response.json({ error: "No storage" }, { status: 503 });
  const body = await request.json().catch(() => null);
  const name = short(body?.teller?.name);
  const relation = short(body?.teller?.relation);
  if (!isStoryId(body?.id) || !name) return Response.json({ error: "Not saved" }, { status: 400 });
  try {
    const story = await saveStory(body.id, relation ? { name, relation } : { name });
    if (story === "expired") return Response.json({ error: "Book expired" }, { status: 410 });
    if (!story) return Response.json({ error: "Book not ready" }, { status: 409 });
    revalidatePath(`/read/${story.id}`);
    // After a lost reply, the first save stands, so its name may differ from the one just sent.
    return Response.json({ id: story.id, teller: story.teller });
  } catch (error) {
    console.error("Story not saved:", error);
    return Response.json({ error: "Not saved" }, { status: 502 });
  }
}
