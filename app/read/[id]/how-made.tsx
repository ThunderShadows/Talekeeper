"use client";

import { W, eventsChecked } from "@/lib/words";
import { Icon } from "../../ui-icon";
import { useLanguage } from "../../use-language";

/** What Sarvam really did for this book. `heard` is false for a sample written without a recording. */
export type Made = { heard: boolean; sample: boolean; checked: boolean; teller: string };

/** The "Story stays true" badge stays hidden until its words are chosen (#218). */
const BADGE = false;

/** Lists only the Sarvam models this book used. `translated` is the version on screen. */
export function HowMade({ made: { heard, sample, checked, teller }, translated, quiz }: { made: Made; translated: boolean; quiz: boolean }) {
  const { t } = useLanguage();
  const steps = [
    heard && ["Saaras v4", sample ? W.saarasSample : W.saaras],
    ["Sarvam 105B", sample && !heard ? W.wroteSample : W.shaped],
    checked && ["Sarvam 105B", W.compared],
    translated && ["Mayura", W.mayura],
    ["Bulbul v4 Flash", W.bulbul],
    quiz && ["Dictate", W.dictate],
  ].filter((step) => !!step) as [string, typeof W.bulbul][];
  return (
    <div className="how">
      {BADGE && checked && !translated && <p className="true"><span aria-hidden="true">✓</span> <strong>{t(W.staysTrue)}</strong> {t(eventsChecked(teller))}</p>}
      <details>
        <summary className="button quiet"><Icon name="book" /> {t(W.howMade)}</summary>
        <ol>{steps.map(([model, what], i) => <li key={i}><strong lang="en">{model}</strong> {t(what)}</li>)}</ol>
      </details>
    </div>
  );
}
