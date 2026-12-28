import { type ReadingDays, loadReading, parseReading } from "./reading";
import { type Result, type Scores, loadScores, parseScores } from "./scores";
import { type Answers, type SetupLanguage, cleanAnswers, isSetupLanguage, loadSetup, parseSetup, saveSetup } from "./setup";

/** Offers parents Google sign-in on /parents. Set to false to hide it. The rest of the page works without it. */
export const ACCOUNTS_LIVE = true;

/** What a phone knows about a child: the days they read, their story checks, and what a parent chose in setup. The choices never go online. */
export type Progress = { days: ReadingDays; results: Scores; likes: Answers };
/** `saved` is the text held online. `key` is random. A new child can take a deleted child's id, so phones check the key too. */
export type Child = { id: string; key: string; name: string; age?: string; languages: SetupLanguage[]; progress: Progress; saved: string };
export const CHILD_IDS = ["1", "2", "3", "4", "5", "6"];

const KEY = "talekeeper-child";
/** The child whose reading this phone saves, or null. */
export type Link = { parent: string; id: string; key: string };
export function phoneChild(): Link | null {
  try {
    const { parent, id, key } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return typeof parent === "string" && typeof key === "string" && CHILD_IDS.includes(id) ? { parent, id, key } : null;
  } catch { return null; }
}
export function setPhoneChild(child: Link | null) {
  try { if (child) localStorage.setItem(KEY, JSON.stringify(child)); else localStorage.removeItem(KEY); } catch { /* Not linked. */ }
}

export const phoneProgress = (): Progress => ({ days: parseReading(loadReading()), results: parseScores(loadScores()), likes: cleanAnswers(parseSetup(loadSetup())) });

/** Puts a child's progress on this phone. Shelf links and the menu language stay as they are. */
export function putOnPhone({ days, results, likes }: Progress) {
  try {
    localStorage.setItem("talekeeper-reading", JSON.stringify(days));
    localStorage.setItem("talekeeper-quiz", JSON.stringify(results));
    localStorage.removeItem("talekeeper-tomorrow"); // It may be another child's pick.
  } catch { /* Not remembered. */ }
  const { language, finished } = parseSetup(loadSetup());
  saveSetup({ ...likes, ...(language && { language }), ...(finished && { finished }) });
  globalThis.window?.dispatchEvent(new Event("shelf-change")); // The home screen may be open.
}
export const NOTHING: Progress = { days: {}, results: {}, likes: {} };

/** Everything saved online about a child's reading, and their languages. Story choices are left out on purpose. */
export const pack = ({ days, results }: Progress, languages: SetupLanguage[]) => JSON.stringify({ days, results, languages });

/** Reads what was saved online. Damaged parts are left out, and so are the story choices that older profiles held. */
export function unpack(saved: unknown): { progress: Progress; languages: SetupLanguage[] } {
  try {
    const { days, results, languages } = JSON.parse(String(saved)) ?? {};
    return {
      progress: { days: parseReading(JSON.stringify(days ?? {})), results: parseScores(JSON.stringify(results ?? {})), likes: {} },
      languages: [...new Set((Array.isArray(languages) ? languages : []).filter(isSetupLanguage))],
    };
  } catch { return { progress: NOTHING, languages: [] }; }
}

/** Joins two phones' progress for the same child. Doing it twice changes nothing. `online` holds the earlier first tries. */
export function join(online: Progress, phone: Progress): Progress {
  const days: ReadingDays = {};
  for (const day of new Set([...Object.keys(online.days), ...Object.keys(phone.days)])) days[day] = [...new Set([...(online.days[day] ?? []), ...(phone.days[day] ?? [])])];
  const results: Scores = {};
  for (const id of new Set([...Object.keys(online.results), ...Object.keys(phone.results)])) {
    const [a, b] = [online.results[id], phone.results[id]];
    const floor = Math.max(a?.floor ?? 0, b?.floor ?? 0);
    const asked = Array.from({ length: Math.max(a?.asked.length ?? 0, b?.asked.length ?? 0) }, (_, i): Result => {
      const [x, y] = [a?.asked[i], b?.asked[i]];
      return { ...y, ...x, first: (x ?? y)!.first, best: !!x?.best || !!y?.best };
    });
    results[id] = { asked, ...(floor && { floor }) };
  }
  return { days, results, likes: { ...online.likes, ...phone.likes } };
}
