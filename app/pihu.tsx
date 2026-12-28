"use client";

import { useState } from "react";
import styles from "./pihu.module.css";

export type Mood = "idle" | "happy" | "listening" | "cheering";

/** Pihu, a folded paper bird. Only for fun: hidden from screen readers, and the words around it say everything. A tap makes it wobble. */
export function Pihu({ mood = "idle", size = 56 }: { mood?: Mood; size?: number }) {
  const [taps, setTaps] = useState(0);
  return (
    <span className={styles.pihu} data-mood={mood} style={{ width: size, height: size }} aria-hidden="true" onClick={() => setTaps(taps + 1)}>
      <svg key={taps} className={taps ? styles.wobble : undefined} viewBox="0 0 64 64" width={size} height={size} strokeLinejoin="round" strokeLinecap="round">
        <g className={styles.body}>
          <path d="M29 50v8m8-9v9" stroke="#b5561f" strokeWidth="2.2" />
          <path d="M3 27 20 35 12 43Z" fill="#c56637" />
          <path d="M12 43 34 29 47 36 38 51 24 52Z" fill="#7a4a99" />
          <path d="M34 29 47 36 38 51Z" fill="#5d2f7c" />
          <g className={styles.head}>
            <path d="M34 29 43 12 54 21 47 36Z" fill="#8f5fae" />
            <path d="M43 12 54 21 41 24Z" fill="#a87bc4" />
            <path d="M54 19 63 24 52 27Z" fill="#f0a62f" />
            {mood === "happy" || mood === "cheering"
              ? <path d="M44.5 22q2-3 4 0" fill="none" stroke="#2b1637" strokeWidth="1.8" />
              : <circle className={styles.eye} cx="47" cy="21" r="2" fill="#2b1637" />}
          </g>
          <path className={styles.wing} d="M35 38 10 14 17 40Z" fill="#ffc347" />
        </g>
        {mood === "listening" && <path className={styles.extra} d="M57 9q4 4 3 9M61 5q5 6 3 14" fill="none" stroke="#c56637" strokeWidth="1.8" />}
        {mood === "cheering" && <path className={styles.extra} d="M27 3l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2ZM60 6l.9 2.2 2.1.8-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.8ZM58 40l.9 2.2 2.1.8-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.8Z" fill="#d6891c" />}
      </svg>
    </span>
  );
}
