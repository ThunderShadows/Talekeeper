"use client";

import { useEffect, useRef, useState } from "react";
import { still } from "@/lib/celebrate";
import styles from "./rewards.module.css";

/**
 * This story check's stars so far. The new ones fly here from the chosen answer, and the number ticks up as each one lands.
 * Hidden from screen readers, because the words beside it already say how many stars were won.
 */
export function StarCounter({ before, now, most }: { before: number; now: number; most: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(before);

  useEffect(() => {
    const counter = box.current;
    const answer = counter?.closest("section")?.querySelector('[data-selected="true"] > span');
    if (!counter || !answer || still()) return setShown(now);
    const [a, b] = [answer.getBoundingClientRect(), counter.getBoundingClientRect()];
    const [x, y] = [a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2];
    setShown(before);
    const flights = [...counter.querySelectorAll("i")].map((star, i) => star.animate([
      { transform: `translate(${x}px, ${y}px) scale(.4)`, opacity: 0 },
      { transform: `translate(${x * 0.8}px, ${y * 0.8 - 28}px) scale(1.5)`, opacity: 1, offset: 0.35 },
      { transform: "none", opacity: 1, offset: 0.95 },
      { transform: "none", opacity: 0 },
    ], { duration: 650, delay: 120 + i * 180, easing: "ease-in-out" }));
    // Timers, so the number is right even if the phone pauses the animation.
    const ticks = flights.map((_, i) => setTimeout(() => setShown(before + i + 1), 740 + i * 180));
    return () => { flights.forEach((flight) => flight.cancel()); ticks.forEach(clearTimeout); };
  }, [before, now]);

  return (
    <span className={styles.counter} ref={box} aria-hidden="true">
      <span key={shown} className={shown > before ? styles.tick : undefined}>{shown}</span> / {most} ★
      {Array.from({ length: now - before }, (_, i) => <i key={i}>★</i>)}
    </span>
  );
}
