import type { Metadata } from "next";
import Link from "next/link";
import { currentLimit } from "@/lib/limits";
import { getSeedStories, isSarvamSample } from "@/lib/seed";
import { storageMode } from "@/lib/storage-mode";
import { Recorder } from "./recorder";

export const metadata: Metadata = { title: "Tell a story · TaleKeeper" };
export const dynamic = "force-dynamic";

export default async function RecordPage() {
  const storage = storageMode();
  // If the count can't be read, let people record. The server checks again before spending.
  const [limit, stories] = await Promise.all([
    storage === "none" ? null : currentLimit().catch(() => null),
    getSeedStories().catch(() => {
      console.warn("Sample books unavailable on the recording screen");
      return [];
    }),
  ]);
  // Prefer a book made from a simulated recording when one is available.
  const samples = stories.filter(isSarvamSample);
  const sample = samples.find((story) => story.transcript?.trim()) ?? samples[0];
  return (
    <main className="record-page">
      <Link className="back" href="/">← <span lang="hi">वापस</span> · Back</Link>
      <div className="record-heading">
        <h1><span lang="hi">कहानी सुनाइए</span><small>Tell a story</small></h1>
      </div>
      <Recorder canGenerate={Boolean(process.env.SARVAM_API_KEY)} storage={storage} limit={limit} sampleId={sample?.id} />
    </main>
  );
}
