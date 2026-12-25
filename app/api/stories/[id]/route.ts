import { discardStory, isStoryId } from "@/lib/saved";
import { storageMode } from "@/lib/storage-mode";

/** Discards a book that was reviewed but not saved. Saved stories can't be deleted here. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (storageMode() === "none" || !isStoryId(id)) return new Response(null, { status: 404 });
  try {
    return new Response(null, { status: (await discardStory(id)) ? 204 : 409 });
  } catch (error) {
    console.error("Story not discarded:", error);
    return new Response(null, { status: 502 });
  }
}
