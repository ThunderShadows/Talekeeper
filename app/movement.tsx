"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { LazyMotion } from "motion/react";
import * as m from "motion/react-m";
import { type Movement, markSlow, movement, saveChoice, tooSlow, way } from "@/lib/movement";
import { useLanguage } from "./use-language";

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribe(update: () => void) {
  const phone = matchMedia(REDUCED);
  phone.addEventListener("change", update);
  addEventListener("movement-change", update);
  addEventListener("storage", update);
  return () => {
    phone.removeEventListener("change", update);
    removeEventListener("movement-change", update);
    removeEventListener("storage", update);
  };
}
const changed = () => dispatchEvent(new Event("movement-change"));
/** How much may move on this phone. The server can't know, so pages start still. */
export const useMovement = () => useSyncExternalStore<Movement>(subscribe, movement, () => "still");

/** Puts `data-lite` or `data-still` on the page for the CSS, and turns lite mode on if frames are slow. */
export function MovementMode() {
  const mode = useMovement();
  useLayoutEffect(() => {
    document.documentElement.toggleAttribute("data-lite", mode === "lite");
    document.documentElement.toggleAttribute("data-still", mode === "still");
  }, [mode]);

  // Measured once, after the page has settled.
  useEffect(() => {
    if (mode !== "full") return;
    const gaps: number[] = [];
    let frame = 0, last = 0;
    const tick = (now: number) => {
      if (last && !document.hidden) gaps.push(now - last);
      last = document.hidden ? 0 : now;
      if (gaps.length < 90) frame = requestAnimationFrame(tick);
      else if (tooSlow(gaps)) { markSlow(); changed(); }
    };
    const start = setTimeout(() => { frame = requestAnimationFrame(tick); }, 2500);
    return () => { clearTimeout(start); cancelAnimationFrame(frame); };
  }, [mode]);
  return null;
}

/** For parents: fewer animations, for an older phone or a quieter screen. */
export function LiteSwitch() {
  const mode = useMovement();
  const { t } = useLanguage();
  if (mode === "still") return null; // The phone's own setting already does more than this.
  return (
    <button type="button" className="button quiet" role="switch" aria-checked={mode === "lite"} onClick={() => { saveChoice(mode === "lite" ? "off" : "on"); changed(); }}>
      {t("Fewer animations", "कम एनिमेशन", "ಕಡಿಮೆ ಅನಿಮೇಷನ್")}: {mode === "lite" ? t("On", "चालू", "ಆನ್") : t("Off", "बंद", "ಆಫ್")}
    </button>
  );
}

const features = () => import("./motion-features").then((file) => file.default);
/** The four tabs. Motion is only downloaded where the mark may slide. */
export function Tabs({ label, children }: { label: string; children: ReactNode }) {
  if (useMovement() !== "full") return <nav aria-label={label}>{children}</nav>;
  return <LazyMotion strict features={features}><nav aria-label={label}>{children}</nav></LazyMotion>;
}

/** Only sideways, because the tabs stay put on a phone while the page behind them scrolls. */
const sideways = (_: unknown, moves: string) => moves.replace(/translate\(([^,]+), [^)]+\)/, "translate($1, 0px)");
/** The mark on the current tab. It slides to the next one, except where less should move. */
export function TabMark() {
  if (useMovement() !== "full") return <span className="mark" />;
  return <m.span className="mark" layoutId="tab" transformTemplate={sideways} transition={{ type: "spring", duration: 0.48, bounce: 0.25 }} />;
}

/** A new screen comes in from the side it's on: tabs further along from the right, and going back from the left. */
export function useScreenChange(hash: string) {
  const path = usePathname();
  const last = useRef<string>(null);
  const running = useRef<{ screen: Animation; from: string; at: number }>(null);
  useLayoutEffect(() => {
    const page = path === "/" ? path + location.hash : path; // `hash` can be a moment behind the address.
    const before = last.current;
    last.current = page;
    const screen = document.querySelector("main");
    if (before === null || before === page || !screen?.animate) return;
    // The address can change in two steps, such as / and then /#books. That is still one move.
    const now = performance.now();
    const from = running.current && now - running.current.at < 100 ? running.current.from : before;
    if (running.current) { running.current.screen.onfinish = running.current.screen.oncancel = null; running.current.screen.cancel(); }
    const mode = movement();
    const side = document.documentElement.dir === "rtl" ? -1 : 1; // The tabs run the other way in Urdu.
    const frames = mode === "full" ? [{ transform: `translateX(${way(from, page) * side * 28}px)`, opacity: 0 }, { transform: "none", opacity: 1 }] : [{ opacity: 0 }, { opacity: 1 }];
    // A screen on its way in must not make the page wider.
    const edges = [document.documentElement, document.body];
    edges.forEach((edge) => { edge.style.overflowX = "clip"; });
    const animation = screen.animate(frames, { duration: mode === "full" ? 480 : 120, easing: mode === "full" ? "cubic-bezier(.2, 1.15, .4, 1)" : "ease-out" });
    animation.onfinish = animation.oncancel = () => { edges.forEach((edge) => { edge.style.overflowX = ""; }); };
    running.current = { screen: animation, from, at: now };
  }, [path, hash]);
}
