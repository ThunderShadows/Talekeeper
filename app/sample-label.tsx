import { W } from "@/lib/words";
import { Say } from "./say";

/** The English wording comes from decision 8 and always shows. The smoke test checks it. */
export function SampleLabel() {
  return <p className="label"><span lang="en">Sample story generated with Sarvam</span><Say words={W.sample} /></p>;
}
