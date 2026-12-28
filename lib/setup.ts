import { LABELLED } from "./labels";
import { LANGUAGES } from "./languages";

// What a parent said about the books their child likes, kept only in this phone's browser.
const KEY = "talekeeper-setup";

/** Shows the ways in on the home screen: the first-visit card and the parents link. */
export const SETUP_LIVE = true;

/** Written in the code, with the setup questions read aloud too. Other languages come from `labels/`. */
export const SETUP_LANGUAGES = { "en-IN": "English", "hi-IN": "हिन्दी", "kn-IN": "ಕನ್ನಡ" } as const;
export type Words = Record<keyof typeof SETUP_LANGUAGES, string>;
/** Any of Sarvam's languages, such as "ta-IN". */
export type SetupLanguage = string;
/** For anything from a link or from storage. A name every object has, like "constructor", is not a language. */
export const isSetupLanguage = (value: unknown): value is SetupLanguage => typeof value === "string" && Object.hasOwn(LANGUAGES, value);
/** The first language on the phone's own list that the app speaks, or English. Phones call Odia "or". */
export const firstLanguage = (phone: readonly string[]): SetupLanguage =>
  phone.map((code) => code.toLowerCase().split("-")[0]).map((code) => LABELLED.find((ours) => ours === `${code === "or" ? "od" : code}-IN`)).find((ours) => !!ours) ?? "en-IN";

type Choice = { value: string; picture: string; label: Words };
export type Question = { id: "age" | "stories" | "length" | "style" | "quiz"; ask: Words; choices: Choice[] };

const words = (en: string, hi: string, kn: string): Words => ({ "en-IN": en, "hi-IN": hi, "kn-IN": kn });

export const QUESTIONS: Question[] = [
  { id: "age", ask: words("How old is your child?", "आपका बच्चा कितने साल का है?", "ನಿಮ್ಮ ಮಗುವಿನ ವಯಸ್ಸು ಎಷ್ಟು?"), choices: [
    { value: "3-5", picture: "🐣", label: words("3–5 years", "3–5 साल", "3–5 ವರ್ಷ") },
    { value: "6-8", picture: "🐥", label: words("6–8 years", "6–8 साल", "6–8 ವರ್ಷ") },
    { value: "9-12", picture: "🦉", label: words("9–12 years", "9–12 साल", "9–12 ವರ್ಷ") },
  ] },
  { id: "stories", ask: words("Which stories do they love?", "उन्हें कैसी कहानियाँ पसंद हैं?", "ಅವರಿಗೆ ಯಾವ ಕಥೆಗಳು ಇಷ್ಟ?"), choices: [
    { value: "funny", picture: "😄", label: words("Funny", "मज़ेदार", "ತಮಾಷೆ") },
    { value: "adventure", picture: "⛰️", label: words("Adventure", "रोमांच", "ಸಾಹಸ") },
    { value: "animals", picture: "🐘", label: words("Animals", "जानवर", "ಪ್ರಾಣಿಗಳು") },
    { value: "magic", picture: "✨", label: words("Magic and mystery", "जादू और रहस्य", "ಮಾಯೆ ಮತ್ತು ರಹಸ್ಯ") },
    { value: "family", picture: "🏡", label: words("Family stories", "परिवार की कहानियाँ", "ಕುಟುಂಬದ ಕಥೆಗಳು") },
    { value: "bedtime", picture: "🌙", label: words("Bedtime and calm", "सोने से पहले की शांत कहानियाँ", "ಮಲಗುವ ಮುನ್ನ, ಶಾಂತ") },
  ] },
  { id: "length", ask: words("How long should a story be?", "कहानी कितनी लंबी हो?", "ಕಥೆ ಎಷ್ಟು ಉದ್ದ ಇರಬೇಕು?"), choices: [
    { value: "short", picture: "📄", label: words("Short", "छोटी", "ಚಿಕ್ಕದು") },
    { value: "medium", picture: "📖", label: words("Medium", "मध्यम", "ಮಧ್ಯಮ") },
    { value: "long", picture: "📚", label: words("Long", "लंबी", "ಉದ್ದ") },
  ] },
  { id: "style", ask: words("How should we tell it?", "कहानी कैसे सुनाएँ?", "ಕಥೆಯನ್ನು ಹೇಗೆ ಹೇಳಬೇಕು?"), choices: [
    { value: "playful", picture: "🎈", label: words("Playful", "चंचल", "ಆಟದಂತೆ") },
    { value: "calm", picture: "🍃", label: words("Calm", "शांत", "ಶಾಂತವಾಗಿ") },
    { value: "exciting", picture: "🚀", label: words("Exciting", "जोशीली", "ರೋಮಾಂಚಕವಾಗಿ") },
    { value: "slow", picture: "🐢", label: words("Slow and clear", "धीरे और साफ़", "ನಿಧಾನವಾಗಿ, ಸ್ಪಷ್ಟವಾಗಿ") },
  ] },
  { id: "quiz", ask: words("How would they like to answer the quiz?", "वे सवालों के जवाब कैसे देना चाहेंगे?", "ಅವರು ಪ್ರಶ್ನೆಗಳಿಗೆ ಹೇಗೆ ಉತ್ತರಿಸಲು ಇಷ್ಟಪಡುತ್ತಾರೆ?"), choices: [
    { value: "tap", picture: "👆", label: words("Tap", "छूकर", "ಒತ್ತಿ") },
    { value: "say", picture: "🗣️", label: words("Say it", "बोलकर", "ಮಾತಿನಲ್ಲಿ") },
    { value: "both", picture: "🙌", label: words("Both", "दोनों", "ಎರಡೂ") },
  ] },
];

export const PRIVACY = words(
  "We save your preferences on this phone. When you make a book, we send your story choices to Sarvam. If you answer by voice, Sarvam receives that recording. We don't ask about your child's feelings or health.",
  "आपकी पसंद इसी फ़ोन में सेव होती है। जब आप किताब बनाते हैं, तब कहानी की पसंद Sarvam को भेजी जाती है। बोलकर जवाब देने पर वह रिकॉर्डिंग Sarvam को मिलती है। हम बच्चे की भावनाओं या सेहत के बारे में नहीं पूछते।",
  "ನಿಮ್ಮ ಆಯ್ಕೆಗಳು ಈ ಫೋನ್‌ನಲ್ಲೇ ಉಳಿಯುತ್ತವೆ. ನೀವು ಪುಸ್ತಕ ಮಾಡುವಾಗ, ಕಥೆಯ ಆಯ್ಕೆಗಳನ್ನು Sarvam ಗೆ ಕಳುಹಿಸುತ್ತೇವೆ. ಮಾತಿನಲ್ಲಿ ಉತ್ತರಿಸಿದರೆ, ಆ ರೆಕಾರ್ಡಿಂಗ್ Sarvam ಗೆ ಹೋಗುತ್ತದೆ. ಮಗುವಿನ ಭಾವನೆ ಅಥವಾ ಆರೋಗ್ಯದ ಬಗ್ಗೆ ನಾವು ಕೇಳುವುದಿಲ್ಲ.",
);

export const MOST_STORIES = 2;
export type Answers = { age?: string; stories?: string[]; length?: string; style?: string; quiz?: string };
/** `finished` means the parent got to the end or skipped, so setup isn't offered on the home screen again. */
export type Setup = Answers & { language?: SetupLanguage; nickname?: string; finished?: boolean; choosingTwo?: boolean };

const allowed = (id: Question["id"], value: unknown): value is string =>
  typeof value === "string" && QUESTIONS.some((q) => q.id === id && q.choices.some((choice) => choice.value === value));

/** Keeps only answers that are on the tiles. Used for saved answers and for what the model heard. */
export function cleanAnswers(from: unknown): Answers {
  if (!from || typeof from !== "object") return {};
  const given = from as Record<string, unknown>;
  const answers: Answers = {};
  for (const id of ["age", "length", "style", "quiz"] as const) {
    const value = given[id];
    if (allowed(id, value)) answers[id] = value;
  }
  const stories = [...new Set((Array.isArray(given.stories) ? given.stories : []).filter((value) => allowed("stories", value)))].slice(0, MOST_STORIES);
  if (stories.length) answers.stories = stories;
  return answers;
}

/** Browsers can block storage, for example in some private windows. The app must still work then. */
export function loadSetup(): string {
  try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; }
}

export function parseSetup(saved: string): Setup {
  try {
    const from: unknown = JSON.parse(saved || "{}");
    if (!from || typeof from !== "object") return {};
    const { language, nickname, finished, choosingTwo } = from as Record<string, unknown>;
    return {
      ...cleanAnswers(from),
      ...(isSetupLanguage(language) && { language }),
      ...(typeof nickname === "string" && nickname.trim() && { nickname: nickname.trim().slice(0, 30) }),
      ...(finished === true && { finished: true }),
      ...(choosingTwo === true && { choosingTwo: true }),
    };
  } catch { return {}; }
}

export function saveSetup(setup: Setup) {
  try { localStorage.setItem(KEY, JSON.stringify(setup)); } catch { /* Not remembered. */ }
}

/** What is sent with a new book. The nickname, favourite stories and quiz choice stay on the phone. */
export type Wishes = Pick<Answers, "age" | "length" | "style">;
export const bookWishes = ({ age, length, style }: Answers): Wishes => ({ ...(age && { age }), ...(length && { length }), ...(style && { style }) });

const SLOW = 0.8;
const PACES: Record<string, number> = { calm: 0.85, playful: 1, exciting: 1.1 };
/** What a parent hears at each pace. The usual pace has no name. */
const VOICES: Record<number, Words> = {
  [SLOW]: words("Slow voice", "धीमी आवाज़", "ನಿಧಾನ ಧ್ವನಿ"),
  [PACES.calm]: words("Gentle voice", "कोमल आवाज़", "ಮೃದು ಧ್ವನಿ"),
  [PACES.exciting]: words("Lively voice", "फुर्तीली आवाज़", "ಉತ್ಸಾಹದ ಧ್ವನಿ"),
};
/** How fast to read aloud, or undefined for the usual pace. The youngest children always get the slow one. */
export function readingPace({ age, style }: Wishes): number | undefined {
  if (style === "slow" || age === "3-5") return SLOW;
  return style ? PACES[style] : undefined;
}

export const answered = (answers: Answers, id: Question["id"]) => (id === "stories" ? !!answers.stories?.length : !!answers[id]);

/** The labels of the chosen tiles, for showing a parent what was picked. */
export const chosen = (answers: Answers): Words[] => QUESTIONS.flatMap(({ id, choices }) =>
  choices.filter(({ value }) => (id === "stories" ? answers.stories?.includes(value) : answers[id] === value)).map(({ label }) => label));

/** How a finished book was made to order, for example "Short · Playful · Slow voice". Empty for a book made without setup. */
export function madeFor({ length, style, pace }: { length?: string; style?: string; pace?: number }): Words | null {
  const labels = [...chosen({ length, style: style === "slow" ? undefined : style }), ...(pace && VOICES[pace] ? [VOICES[pace]] : [])];
  const join = (language: keyof Words) => labels.map((one) => one[language]).join(" · ");
  return labels.length ? words(join("en-IN"), join("hi-IN"), join("kn-IN")) : null;
}
