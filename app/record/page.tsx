import type { Metadata } from "next";
import Link from "next/link";
import { storageMode } from "@/lib/storage-mode";
import { Recorder } from "./recorder";

export const metadata: Metadata = { title: "Tell a story · TaleKeeper" };
export const dynamic = "force-dynamic";

export default function RecordPage() {
  return (
    <main>
      <Link className="back" href="/">← <span lang="hi">वापस</span> · Back</Link>
      <h1><span lang="hi">कहानी सुनाइए</span><small>Tell a story</small></h1>
      <Recorder storage={storageMode()} />
    </main>
  );
}
