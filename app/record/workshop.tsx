import { useEffect, useRef, type RefObject } from "react";
import { useLanguage } from "../use-language";
import styles from "./workshop.module.css";

/** Observe the recorder's stream without opening another microphone or playing it through the speaker. */
export function VoiceRibbon({ stream }: { stream: RefObject<MediaStream | null> }) {
  const ribbon = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const media = stream.current;
    const node = ribbon.current;
    if (!media || !node || !window.AudioContext) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => reduced.matches || document.documentElement.matches("[data-lite], [data-still]");
    if (still()) return;
    let context: AudioContext | undefined;
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      if (context) void context.close().catch(() => {});
      context = undefined;
    };
    try {
      context = new AudioContext();
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      context.createMediaStreamSource(media).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      const bars = Array.from(node.children) as HTMLElement[];
      const levels = bars.map(() => 0);
      let last = 0;
      const draw = (now: number) => {
        if (still()) return stop();
        if (now - last >= 40) {
          last = now;
          analyser.getByteTimeDomainData(samples);
          let peak = 0;
          for (const sample of samples) peak = Math.max(peak, Math.abs(sample - 128));
          const level = Math.min(1, peak / 55);
          levels.shift();
          levels.push(level);
          bars.forEach((bar, i) => { bar.style.transform = "scaleY(" + (0.12 + levels[i] * 0.88) + ")"; });
          node.style.setProperty("--voice", String(level));
        }
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    } catch { stop(); } // Recording still works if the browser refuses a visualiser.
    return stop;
  }, [stream]);
  return <span className={styles.ribbon} aria-hidden="true" ref={ribbon}>
    {Array.from({ length: 21 }, (_, i) => <i key={i} />)}
  </span>;
}

export function Prompt({ seconds }: { seconds: number }) {
  const { t } = useLanguage();
  const prompts = [
    t("Where did it happen?", "यह कहाँ हुआ?", "ಇದು ಎಲ್ಲಿ ನಡೆಯಿತು?"),
    t("Who was there?", "वहाँ कौन था?", "ಅಲ್ಲಿ ಯಾರು ಇದ್ದರು?"),
    t("What happened next?", "फिर क्या हुआ?", "ಮುಂದೆ ಏನಾಯಿತು?"),
  ];
  const index = Math.min(Math.floor(seconds / 18), prompts.length - 1);
  return <p key={index} className={styles.prompt}>{prompts[index]}</p>;
}

export function Workshop({ step }: { step: "writing" | "making" | "narrating" }) {
  const { t } = useLanguage();
  const current = ["writing", "making", "narrating"].indexOf(step);
  return <>
    <ol className={styles.steps}>
      {["Saaras v4", "Sarvam 105B", "Bulbul v4"].map((name, i) =>
        <li key={name} aria-current={i === current ? "step" : undefined}>
          <b aria-hidden="true">{i < current ? "✓" : i + 1}</b>{name}
        </li>)}
    </ol>
    <p className="hint">{t("Later, Mayura can translate supported languages.", "बाद में Mayura समर्थित भाषाओं में अनुवाद कर सकता है।", "ನಂತರ Mayura ಬೆಂಬಲಿತ ಭಾಷೆಗಳಿಗೆ ಅನುವಾದಿಸಬಹುದು.")}</p>
  </>;
}
