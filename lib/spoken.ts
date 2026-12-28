import type { QuizQuestion } from "./story";

// Speech recognition may write spoken numbers as digits, so number words in the quiz are compared as digits too.
const NUMBERS = [["एक", "one"], ["दो", "two"], ["तीन", "three"], ["चार", "four"], ["पाँच", "five"], ["छह", "six"], ["सात", "seven"], ["आठ", "eight"], ["नौ", "nine"], ["दस", "ten"]];

/** Splits text into words. Spelling marks that speech recognition often varies are evened out. */
function split(text: string): string[] {
  const plain = text.normalize("NFKD").toLowerCase().replace(/\u0901/g, "\u0902").replace(/[\u093c\u0903\u200c\u200d'’]/g, "");
  return plain.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}
const digits = new Map(NUMBERS.flatMap((names, i) => names.map((name) => [split(name)[0], String(i + 1)])));
const words = (text: string) => split(text).map((word) => digits.get(word) ?? word);

const NEGATIVE = new Set(words(`
  no not never none cannot cant didnt doesnt dont isnt wasnt werent wont couldnt
  नहीं नही न ना मत नाही नको না নয় নেই નહીં નથી ના ਨਹੀਂ ਨਾ ନାହିଁ ନୁହେଁ ନା இல்லை அல்ல కాదు లేదు ಇಲ್ಲ ಅಲ್ಲ ഇല്ല അല്ല
  নাই নহয় نہیں مت نہ نہٕ छैन होइन थिएन नहि नै नास्ति नेईं नङा ना नाहे ꯅꯠꯇꯦ ꯂꯩꯇꯦ ᱵᱟᱝ ᱵᱟᱹᱱᱩᱜ`));
const FILLER = new Set(words(`
  a an the of in on at to by for from with and or but is was were it he she they his her its um uh very so some
  का की के को में से पर ने और या भी ही तो था थी थे है हैं हो वह वो यह ये उस उसने उसका अपना अपनी अपने बहुत चा ची चे ला आणि व आहे होता होती`));

/** Words that say nothing alone. Outside Hindi, Marathi and English, very short words are treated this way too. */
const isFiller = (word: string) => FILLER.has(word) || (word.length <= 2 && !/[\p{Script=Devanagari}\p{N}]/u.test(word));

/** Whether two words differ by at most one added, missing or changed letter. */
function nearlySame(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < Math.min(a.length, b.length) - start && a.at(-1 - end) === b.at(-1 - end)) end++;
  return Math.max(a.length, b.length) - start - end <= 1;
}

/** Whether the child said this word, allowing a small variation. Short words, and words from the quiz itself, must match exactly. */
function wasSaid(word: string, heard: string[], known: Set<string>) {
  const shortest = /[a-z]/.test(word) ? 6 : 4;
  return heard.includes(word) || (word.length >= shortest && heard.some((other) => !known.has(other) && other.length >= shortest && nearlySame(word, other)));
}

/**
 * Finds which option a child said, or null if it isn't clear. A right or wrong option is found the same way, so an
 * unclear answer is never marked. Unless the whole answer matches an option, it is unclear when it has a "not" in it,
 * mentions two options, or only has words that don't tell the options apart.
 */
export function spokenOption(said: string, question: QuizQuestion): number | null {
  const heard = words(said);
  const phrases = question.options.map((option, i) => [option, ...(i === question.answerIndex ? question.acceptedAnswers : [])].map(words));
  const exact = phrases.flatMap((options, i) => (options.some((phrase) => phrase.length > 0 && phrase.join(" ") === heard.join(" ")) ? [i] : []));
  if (exact.length > 0) return exact.length === 1 ? exact[0] : null;
  if (heard.some((word) => NEGATIVE.has(word))) return null;

  const asked = words(question.question);
  const known = new Set([...asked, ...phrases.flat(2)]);
  const scores = phrases.map((options, i) => {
    const elsewhere = new Set([...asked, ...phrases.filter((_, other) => other !== i).flat(2)]);
    return options.map((phrase) => {
      const telling = phrase.filter((word) => !elsewhere.has(word) && !isFiller(word) && !NEGATIVE.has(word));
      const share = telling.length ? telling.filter((word) => wasSaid(word, heard, known)).length / telling.length : 0;
      // "He could swim" mentions "He could not swim" but means the opposite, so it can't choose it.
      return { mentioned: share > 0, chosen: share >= 0.5 && !phrase.some((word) => NEGATIVE.has(word)) };
    });
  });
  const mentioned = scores.flatMap((options, i) => (options.some((phrase) => phrase.mentioned) ? [i] : []));
  return mentioned.length === 1 && scores[mentioned[0]].some((phrase) => phrase.chosen) ? mentioned[0] : null;
}
