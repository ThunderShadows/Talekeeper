import type { ShelfItem } from "./shelf";
import type { Words } from "./setup";

const say = (en: string, hi: string, kn: string): Words => ({ "en-IN": en, "hi-IN": hi, "kn-IN": kn });

/** Sample titles in the menu languages. */
const SAMPLES: Record<string, Words> = {
  "bandar-aur-magarmachh": say("The Jamun Tree", "जामुन का पेड़", "ಜಾಮೂನು ಮರ"),
  "sher-aur-khargosh": say("The Lion and the Rabbit", "प्यारा खरगोश और दयालु शेर", "ಮುದ್ದಾದ ಚಿಕ್ಕ ಮೊಲ ಮತ್ತು ದಯಾಳು ಸಿಂಹ"),
  "neela-siyar": say("The Blue Jackal", "नीला सियार", "ನೀಲಿ ನರಿ"),
  "elephants-and-mice": say("The Kind Elephants and the Little Mice", "दयालु हाथी और छोटे चूहे", "ದಯೆಯ ಆನೆಗಳು ಮತ್ತು ಚಿಕ್ಕ ಇಲಿಗಳು"),
  "punyakoti": say("Punyakoti the Cow", "पुण्यकोटी गाय की सच्चाई", "ಪುಣ್ಯಕೋಟಿ ಹಸುವಿನ ಸತ್ಯ"),
};

/** A sample's title in each menu language. A family's own title is never translated here. */
export const sampleTitle = (story: Pick<ShelfItem, "id" | "sample">): Words | undefined => (story.sample ? SAMPLES[story.id] : undefined);
