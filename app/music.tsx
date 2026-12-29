"use client";

import { useEffect, useSyncExternalStore } from "react";
import styles from "./music.module.css";
import { useLanguage } from "./use-language";

/** One player for the whole visit, made the first time someone asks for music. */
let player: HTMLAudioElement | undefined;
let wanted = false;
/** Only the home screens have music, so it can never play over a story being read or recorded. */
let allowed = false;
const LOUDNESS = 0.6;
const changed = () => dispatchEvent(new Event("music-change"));

function update() {
  if (!wanted || !allowed || document.hidden) return player?.pause();
  if (!player) {
    player = new Audio("/music.mp3");
    player.loop = true;
    player.volume = LOUDNESS;
  }
  player.play().catch((error) => {
    // Leaving while it loads stops it, which is not a problem. Anything else turns the button off again.
    if (error instanceof DOMException && error.name === "AbortError") return;
    wanted = false;
    changed();
  });
}

/** Lets music play while this screen is open, and stops it on the way out. */
export function useMusic() {
  useEffect(() => {
    allowed = true;
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      allowed = false;
      update();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
}

function subscribe(listen: () => void) {
  addEventListener("music-change", listen);
  return () => removeEventListener("music-change", listen);
}

/** "Music" in each language. The button shows only a note, so this is for screen readers. */
const NAMES: Record<string, string> = {
  "as-IN": "সংগীত", "bn-IN": "সঙ্গীত", "doi-IN": "संगीत", "gu-IN": "સંગીત", "hi-IN": "संगीत", "kn-IN": "ಸಂಗೀತ", "kok-IN": "संगीत",
  "mai-IN": "संगीत", "ml-IN": "സംഗീതം", "mr-IN": "संगीत", "ne-IN": "सङ्गीत", "od-IN": "ସଙ୍ଗୀତ", "pa-IN": "ਸੰਗੀਤ", "sa-IN": "सङ्गीतम्",
  "sd-IN": "संगीत", "ta-IN": "இசை", "te-IN": "సంగీతం", "ur-IN": "موسیقی",
};

/** Quiet background music. Off until someone turns it on. */
export function MusicButton() {
  const { language } = useLanguage();
  const on = useSyncExternalStore(subscribe, () => wanted, () => false);
  return (
    <button type="button" className={styles.music} aria-pressed={on} aria-label={NAMES[language] ?? "Music"} lang={NAMES[language] ? undefined : "en"} onClick={() => { wanted = !wanted; update(); changed(); }}>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <g className={styles.notes}><path d="M9 18V5.5L20 3v12.5" /><ellipse cx="6" cy="18" rx="3" ry="2.6" fill="currentColor" /><ellipse cx="17" cy="15.5" rx="3" ry="2.6" fill="currentColor" /></g>
        {!on && <path d="M3 3l18 18" />}
      </svg>
    </button>
  );
}
