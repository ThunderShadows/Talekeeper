import { flameSize } from "@/lib/reading";
import styles from "./pihu.module.css";

/** The streak as a flame that grows at 3 and 7 days. The number beside it says the same. */
export function Flame({ streak, scale = 1 }: { streak: number; scale?: number }) {
  const step = flameSize(streak);
  const size = [18, 23, 29][step] * scale;
  return (
    <svg className={styles.flame} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24">
      <path d="M11 1.5c.8 5.3-7 8.4-7 13.6a8 8 0 0 0 16 0c0-2.8-1.3-5.9-3.4-7.8.2 2-.6 3.2-1.7 3.8C15.7 7.5 14.5 4.1 11 1.5Z" fill="#d9541e" />
      {step > 0 && <path d="M12 9.5c.3 3-3.9 4.2-3.9 7.4a4 4 0 0 0 8 0c0-1.7-.8-3-1.9-4-.1 1-.5 1.5-1 1.7.1-1.9-.3-3.7-1.2-5.1Z" fill="#ffb52e" />}
      {step > 1 && <ellipse cx="12.1" cy="18.3" rx="1.9" ry="2.3" fill="#fff3c4" />}
    </svg>
  );
}
