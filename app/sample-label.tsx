import { W } from "@/lib/words";
import { Say } from "./say";

/** Shows that a book isn't a real family's story. The English always shows, and the smoke test checks it. */
export function SampleLabel() {
  return <p className="label"><span lang="en">Sample story</span><Say words={W.sample} /></p>;
}
