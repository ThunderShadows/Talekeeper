import { checkStorybook } from "@/lib/storybook";
import { storageMode } from "@/lib/storage-mode";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (storageMode() === "none" || !/^[a-f0-9]{32}$/.test(id)) return new Response(null, { status: 404 });
  const state = await checkStorybook(id);
  return state ? Response.json(state) : new Response(null, { status: 404 });
}
