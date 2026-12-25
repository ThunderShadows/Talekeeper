import type { Metadata } from "next";
import Link from "next/link";
import { currentLimit } from "@/lib/limits";
import { storageMode } from "@/lib/storage-mode";
import { Recorder } from "./recorder";

export const metadata: Metadata = { title: "Tell a story · TaleKeeper" };
export const dynamic = "force-dynamic";

export default async function RecordPage() {
  const storage = storageMode();
  // If the count can't be read, let people record. The server checks again before spending.
  const limit = storage === "none" ? null : await currentLimit().catch(() => null);
  return (
    <main>
      <Link className="back" href="/">← <span lang="hi">वापस</span> · Back</Link>
      <h1><span lang="hi">कहानी सुनाइए</span><small>Tell a story</small></h1>
      <Recorder storage={storage} limit={limit} />
    </main>
  );
}
