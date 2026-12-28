/** How much a screen may move. "still" is the phone's own setting, "lite" is for slower phones or by choice. */
export type Movement = "full" | "lite" | "still";
export type LiteChoice = "on" | "off" | null;

const KEY = "talekeeper-lite";
const SLOW = "talekeeper-slow";
/** Used while storage is blocked or full, until the page is closed. */
let unsaved: LiteChoice = null;
export function loadChoice(): LiteChoice {
  if (unsaved) return unsaved;
  try { const saved = localStorage.getItem(KEY); return saved === "on" || saved === "off" ? saved : null; } catch { return null; }
}
export function saveChoice(choice: "on" | "off") {
  try { localStorage.setItem(KEY, choice); unsaved = null; } catch { unsaved = choice; }
}
const wasSlow = () => { try { return sessionStorage.getItem(SLOW) === "yes"; } catch { return false; } };
export const markSlow = () => { try { sessionStorage.setItem(SLOW, "yes"); } catch { /* Measured again on the next page. */ } };

/** A parent's choice comes before what the phone seems to need, and the phone's reduced motion setting before both. */
export function decide({ still, choice, saveData, memory, slow }: { still: boolean; choice: LiteChoice; saveData?: boolean; memory?: number; slow: boolean }): Movement {
  if (still) return "still";
  if (choice) return choice === "on" ? "lite" : "full";
  return saveData || (memory !== undefined && memory <= 2) || slow ? "lite" : "full";
}

export function movement(): Movement {
  const phone = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  return decide({ still: matchMedia("(prefers-reduced-motion: reduce)").matches, choice: loadChoice(), saveData: phone.connection?.saveData, memory: phone.deviceMemory, slow: wasSlow() });
}

/** Whether frames took too long, from the gaps between them in milliseconds. One long gap, such as a page loading, doesn't count. */
export function tooSlow(gaps: number[]): boolean {
  const usual = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
  return gaps.length >= 40 && usual > 20; // Below 50 frames a second.
}

const PLACES = ["/", "/#progress", "/#books", "/record", "/parents", "/setup", "/privacy"];
/** Which way a new screen comes in: 1 for a tab further along or a book, and -1 for going back. */
export function way(from: string, to: string): 1 | -1 {
  const place = (page: string) => {
    if (page.startsWith("/read/")) return PLACES.length;
    const at = PLACES.indexOf(page.replace(/#(family|saved)$/, "#books").replace(/^\/#(home)?$/, "/"));
    return at < 0 ? 0 : at;
  };
  return place(to) >= place(from) ? 1 : -1;
}
