import type { Metadata } from "next";
import Link from "next/link";
import { currentLimit } from "@/lib/limits";
import { getSeedStories } from "@/lib/seed";
import { storageMode } from "@/lib/storage-mode";
import { R } from "@/lib/record-words";
import { W } from "@/lib/words";
import { LanguageButton } from "../language-button";
import { Say } from "../say";
import { Recorder } from "./recorder";
import "./recording.css";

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
  const samples = stories.filter((story) => story.sample);
  const sample = samples.find((story) => story.transcript?.trim()) ?? samples[0];
  return (
    <main className="record-page">
      <div className="screen-top"><Link className="back" href="/">← <Say words={R.back} /></Link><LanguageButton /></div>
      <h1><Say words={R.title} /></h1>
      <Recorder storage={storage} limit={limit} sampleId={sample?.id} />
      <p className="art-credit"><Say words={W.illustration} /></p>
    </main>
  );
}
