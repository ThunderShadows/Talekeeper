/** Set on <html> for phones that need less movement (#243). */
export const lite = () => document.documentElement.hasAttribute("data-lite");
/** Whether this phone asks for less motion. */
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Pieces of confetti in a burst. */
export const pieces = (isLite: boolean) => (isLite ? 14 : 64);

/** One small burst of confetti from an element. Returns a way to stop it. Confetti is only extra, so a failed download is ignored. */
export function celebrate(from: Element): () => void {
  if (still()) return () => {};
  let stopped = false;
  let stop = () => {};
  import("canvas-confetti").then(({ default: confetti }) => {
    if (stopped) return;
    const box = from.getBoundingClientRect();
    void confetti({
      particleCount: pieces(lite()), spread: 75, startVelocity: 26, ticks: 110, scalar: 0.9, disableForReducedMotion: true,
      colors: ["#ffca5e", "#be7c1f", "#0b5d4e", "#7a3b8f", "#c56637"],
      origin: { x: (box.left + box.width / 2) / innerWidth, y: Math.max(0.1, Math.min(0.8, (box.top + box.height / 2) / innerHeight)) },
    });
    stop = () => confetti.reset();
  }).catch(() => {});
  return () => { stopped = true; stop(); };
}
