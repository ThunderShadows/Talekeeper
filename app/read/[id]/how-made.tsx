"use client";

import { W, eventsChecked } from "@/lib/words";
import { Icon } from "../../ui-icon";
import { useLanguage } from "../../use-language";

/** What Sarvam really did for this book. `heard` is false for a sample written without a recording. */
export type Made = { heard: boolean; sample: boolean; checked: boolean; teller: string };

/** Lists only the Sarvam models this book used. `translator` made the version on screen, or is null for the original. */
export function HowMade({ made: { heard, sample, checked, teller }, translator, voice, quiz }: { made: Made; translator: "mayura:v1" | "sarvam-translate:v1" | null; voice: boolean; quiz: boolean }) {
  const { t } = useLanguage();
  const steps = [
    heard && ["Saaras v4", sample ? W.saarasSample : W.saaras],
    ["Sarvam 105B", sample && !heard ? W.wroteSample : W.shaped],
    checked && ["Sarvam 105B", W.compared],
    translator && [translator === "mayura:v1" ? "Mayura" : "Sarvam Translate", W.mayura],
    voice && ["Bulbul v4 Flash", W.bulbul],
    quiz && ["Saaras v4", W.hearsAnswers],
  ].filter((step) => !!step) as [string, typeof W.bulbul][];
  return (
    <div className="how">
      {checked && !translator && <p className="true"><span aria-hidden="true">✓</span> {t(eventsChecked(teller))}</p>}
      <details>
        <summary className="button quiet"><Icon name="book" /> {t(W.howMade)}</summary>
        <ol>{steps.map(([model, what], i) => <li key={i}><strong lang="en">{model}</strong> {t(what)}</li>)}</ol>
      </details>
    </div>
  );
}
