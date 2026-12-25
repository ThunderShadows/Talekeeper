import type { QuizQuestion } from "./story";

/** Splits text into simple words. Spelling marks that speech recognition often varies are evened out. */
function words(text: string): string[] {
  const plain = text.normalize("NFKD").toLowerCase().replace(/\u0901/g, "\u0902").replace(/[\u093c\u0903\u200c\u200d]/g, "");
  return (plain.match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).filter((word) => !["a", "an", "the"].includes(word));
}

/** Whether two words differ by at most one added, missing or changed letter. */
function nearlySame(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < Math.min(a.length, b.length) - start && a.at(-1 - end) === b.at(-1 - end)) end++;
  return Math.max(a.length, b.length) - start - end <= 1;
}

/** 1 for the same word, a little less for a small variation. Short words, and words from the quiz itself, must match exactly. */
function similarity(word: string, heard: string[], known: Set<string>) {
  if (heard.includes(word)) return 1;
  const shortest = /[a-z]/.test(word) ? 5 : 4;
  return word.length >= shortest && heard.some((other) => !known.has(other) && other.length >= shortest && nearlySame(word, other)) ? 0.8 : 0;
}

/**
 * Finds which option a child said, or null if it isn't clear. A right or wrong option is found the same way, so an
 * unclear answer is never marked wrong. Words shared with the question or another option don't help to tell them apart.
 */
export function spokenOption(said: string, question: QuizQuestion): number | null {
  const heard = words(said);
  const phrases = question.options.map((option, i) => [option, ...(i === question.answerIndex ? question.acceptedAnswers : [])].map(words));
  const asked = words(question.question);
  const exact = phrases.findIndex((options) => options.some((phrase) => phrase.length > 0 && phrase.join(" ") === heard.join(" ")));
  if (exact >= 0) return exact;

  const known = new Set([...asked, ...phrases.flat(2)]);
  const scores = phrases.map((options, i) => {
    const elsewhere = new Set([...asked, ...phrases.filter((_, other) => other !== i).flat(2)]);
    return Math.max(...options.map((phrase) => {
      const telling = phrase.filter((word) => !elsewhere.has(word));
      return telling.length ? telling.reduce((sum, word) => sum + similarity(word, heard, known), 0) / telling.length : 0;
    }));
  });
  // Naming two options is unclear too.
  const named = scores.flatMap((score, i) => (score >= 0.5 ? [i] : []));
  return named.length === 1 ? named[0] : null;
}
