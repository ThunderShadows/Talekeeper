/** How far a page moves for a finger that moved `dx`. Where there is no page to turn to, it stretches less and less, like rubber. */
export const follow = (dx: number, width: number, open: boolean) => (open ? dx : (Math.sign(dx) * width * 0.25 * Math.abs(dx)) / (Math.abs(dx) + width * 0.5));

/** Whether letting go turns the page: a third of the way across, or a quick flick the same way. `speed` is in pixels a second. */
export const turns = (dx: number, speed: number, width: number) => Math.abs(dx) > width / 3 || (Math.abs(dx) > 24 && Math.abs(speed) > 350 && Math.sign(speed) === Math.sign(dx));

/** Where a spring is at each 60th of a second, from `from` pixels away and moving at `speed`, until it rests at 0. */
export function spring(from: number, speed: number): number[] {
  const path = [from];
  let [x, v] = [from, Math.max(-2500, Math.min(2500, speed))];
  while (path.length < 60 && (Math.abs(x) > 0.5 || Math.abs(v) > 8)) {
    v += (-240 * x - 26 * v) / 60;
    x += v / 60;
    path.push(x);
  }
  path[path.length - 1] = path.length > 1 ? 0 : from;
  return path;
}
