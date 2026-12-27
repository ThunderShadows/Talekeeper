import type { Metadata } from "next";
import { currentLimit } from "@/lib/limits";
import { getSeedStories } from "@/lib/seed";
import { storageMode } from "@/lib/storage-mode";
import { R } from "@/lib/record-words";
import { W } from "@/lib/words";
import { Say } from "../say";
import { Recorder } from "./recorder";
import "./recording.css";

export const metadata: Metadata = { title: "Tell a story · TaleKeeper" };
export const dynamic = "force-dynamic";

/** `invite` is the link sent to a grandparent: only the recorder, in the language the family chose. */
export default async function RecordPage({ searchParams }: { searchParams: Promise<{ invite?: string | string[]; lang?: string | string[] }> }) {
  const { invite, lang } = await searchParams;
  const invited = invite === "1";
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
    <main className={invited ? "record-page invited" : "record-page"}>
      <h1><Say words={R.title} /></h1>
      <Recorder storage={storage} limit={limit} sampleId={invited ? undefined : sample?.id} invited={invited} lang={lang} />
      <p className="art-credit"><Say words={W.illustration} /></p>
    </main>
  );
}
