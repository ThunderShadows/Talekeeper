"use client";

import { type MouseEvent, useEffect, useState } from "react";
import styles from "./word-bubble.module.css";

type Bubble = { word: string; x: number; y: number };

/** The word under a point, and where it is. Null for spaces, punctuation and old browsers. */
function wordAt(x: number, y: number, page: Element, language: string): Bubble | null {
  if (typeof Intl.Segmenter !== "function") return null;
  const place = document.caretPositionFromPoint?.(x, y);
  const older = place ? null : document.caretRangeFromPoint?.(x, y);
  const [node, offset] = place ? [place.offsetNode, place.offset] : [older?.startContainer, older?.startOffset ?? 0];
  if (!(node instanceof Text) || !page.contains(node)) return null;
  for (const { segment, index, isWordLike } of new Intl.Segmenter(language, { granularity: "word" }).segment(node.data)) {
    if (!isWordLike || offset < index || offset > index + segment.length) continue;
    const range = document.createRange();
    range.setStart(node, index);
    range.setEnd(node, index + segment.length);
    const box = range.getBoundingClientRect();
    // A tap on empty space finds the nearest letter, which isn't what was tapped.
    if (x >= box.left - 4 && x <= box.right + 4 && y >= box.top - 4 && y <= box.bottom + 4) return { word: segment, x: box.left + box.width / 2, y: box.top };
  }
  return null;
}

/** Shows a tapped word larger, in a small speech bubble. Hidden from screen readers, which already read each word. */
export function useWordBubble(language: string) {
  const [bubble, setBubble] = useState<(Bubble & { key: number }) | null>(null);
  useEffect(() => {
    if (!bubble) return;
    const hide = () => setBubble(null);
    const timer = setTimeout(hide, 1800);
    addEventListener("scroll", hide, { passive: true });
    return () => { clearTimeout(timer); removeEventListener("scroll", hide); };
  }, [bubble]);

  function tap(event: MouseEvent<HTMLElement>) {
    if (getSelection()?.isCollapsed === false) return; // Someone is copying the text.
    const found = wordAt(event.clientX, event.clientY, event.currentTarget, language);
    setBubble(found && { ...found, key: Date.now() });
  }
  return {
    tap,
    hide: () => setBubble(null),
    shown: bubble && (
      <span key={bubble.key} className={styles.place} aria-hidden="true" lang={language} dir="auto"
        style={{ top: bubble.y, left: `clamp(4.5rem, ${bubble.x}px, 100vw - 4.5rem)` }}><span className={styles.bubble}>{bubble.word}</span></span>
    ),
  };
}
