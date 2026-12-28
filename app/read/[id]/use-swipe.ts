import { type PointerEvent, type RefObject, useLayoutEffect, useRef } from "react";
import { lite, still } from "@/lib/celebrate";
import { follow, spring, turns } from "@/lib/swipe";

const move = (x: number) => `translateX(${x}px)`;
const settle = (page: Element, from: number, speed: number) => {
  const path = spring(from, speed);
  page.animate(path.map((x) => ({ transform: move(x) })), { duration: (path.length * 1000) / 60 });
};

/** Phones use a swipe from the very edge to go back, so those are left alone. */
const EDGE = 24;

/**
 * Turns the page with a finger. The page follows it, then springs into place. `canTurn` says whether there is a page that way (1 is forward).
 * The buttons do the same, so nothing needs a swipe. With less motion, the page doesn't follow, but a swipe still turns it.
 */
export function useSwipe(page: RefObject<HTMLElement | null>, index: number, canTurn: (step: 1 | -1) => boolean, turn: (step: 1 | -1) => void) {
  const drag = useRef<{ x: number; y: number; width: number; on: boolean; dx: number; trail: [number, number][] } | null>(null);
  const arriving = useRef<{ from: number; speed: number } | null>(null);
  /** A finger that moved wasn't a tap on a word. */
  const swiped = useRef(false);

  // The new page starts where the old one's edge was, so the two move as one sheet.
  useLayoutEffect(() => {
    if (arriving.current && page.current) settle(page.current, arriving.current.from, arriving.current.speed);
    arriving.current = null;
  }, [index, page]);

  /** 1 or -1 for the page a finger is pulling in. Urdu and Kashmiri books turn the other way. */
  const stepFor = (dx: number, on: Element): 1 | -1 => ((dx < 0) === (getComputedStyle(on).direction !== "rtl") ? 1 : -1);
  const picture = () => page.current?.closest(".spread")?.querySelector<HTMLElement>("figure img");

  function onPointerDown(event: PointerEvent) {
    // A second finger means zooming, so the page goes back to its place.
    if (drag.current) finish(event, false);
    if (!event.isPrimary) return;
    swiped.current = false;
    if (event.pointerType === "mouse" || !page.current || event.clientX < EDGE || event.clientX > innerWidth - EDGE) return;
    drag.current = { x: event.clientX, y: event.clientY, width: event.currentTarget.clientWidth, on: false, dx: 0, trail: [] };
  }

  function onPointerMove(event: PointerEvent) {
    const now = drag.current;
    if (!now || !event.isPrimary || !page.current) return;
    now.dx = event.clientX - now.x;
    const dy = Math.abs(event.clientY - now.y);
    if (!now.on) {
      if (dy > 10 && dy > Math.abs(now.dx)) return void (drag.current = null); // Scrolling.
      if (Math.abs(now.dx) < 10 || Math.abs(now.dx) < dy * 1.3) return;
      now.on = swiped.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    now.trail = [...now.trail.filter(([at]) => event.timeStamp - at < 90), [event.timeStamp, event.clientX]];
    if (still()) return;
    const x = follow(now.dx, now.width, canTurn(stepFor(now.dx, page.current)));
    page.current.style.transform = move(x);
    const art = lite() ? null : picture();
    if (art) {
      const grow = Math.min(0.05, Math.abs(x) / now.width / 5);
      art.style.transform = `translateX(${Math.sign(x) * grow * 0.45 * art.clientWidth}px) scale(${1 + grow})`; // Never far enough to show an edge.
    }
  }

  function finish(event: PointerEvent, letGo: boolean) {
    const now = drag.current;
    const old = page.current;
    drag.current = null;
    if (!now?.on || !old) return;
    if (letGo) now.dx = event.clientX - now.x;
    const [first] = now.trail;
    const time = first ? event.timeStamp - first[0] : 0;
    const speed = first && time > 0 ? ((event.clientX - first[1]) * 1000) / time : 0;
    const step = stepFor(now.dx, old);
    const open = canTurn(step);
    const x = still() ? 0 : follow(now.dx, now.width, open);
    old.style.transform = "";
    const art = picture();
    if (art?.style.transform) {
      art.animate([{ transform: art.style.transform }, { transform: "none" }], { duration: 300, easing: "ease-out" });
      art.style.transform = "";
    }
    if (!letGo || !open || !turns(now.dx, speed, now.width)) {
      if (x) settle(old, x, letGo ? speed : 0);
      return;
    }
    if (!still()) {
      const side = Math.sign(now.dx);
      // A copy of the old page leaves while the real one is replaced, so the sound changes within the same touch.
      const copy = old.cloneNode(true) as HTMLElement;
      copy.removeAttribute("tabindex");
      copy.setAttribute("aria-hidden", "true");
      copy.style.cssText = `position:absolute;margin:0;top:${old.offsetTop}px;left:${old.offsetLeft}px;width:${old.offsetWidth}px;pointer-events:none`;
      old.parentElement?.append(copy);
      copy.animate([{ transform: move(x) }, { transform: move(side * now.width) }], { duration: 220, easing: "ease-out", fill: "forwards" });
      setTimeout(() => copy.remove(), 230);
      arriving.current = { from: x - side * now.width, speed };
    }
    turn(step);
  }

  return {
    swiped,
    handlers: { onPointerDown, onPointerMove, onPointerUp: (event: PointerEvent) => { if (event.isPrimary) finish(event, true); }, onPointerCancel: (event: PointerEvent) => finish(event, false) },
  };
}
