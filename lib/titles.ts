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
  // These are only in the three languages for now. The others show the English title.
  "mithu-ki-rangoli": { "en-IN": "Mithu's Rangoli", "hi-IN": "मीठू की रंगोली", "kn-IN": "ಮೀಠೂವಿನ ರಂಗೋಲಿ" },
  "the-travelling-moustache": { "en-IN": "The Travelling Moustache", "hi-IN": "घूमती-फिरती मूंछ", "kn-IN": "ಓಡಾಡುವ ಮೀಸೆ" },
  "the-tailors-thread": { "en-IN": "The Tailor in the Guava Tree", "hi-IN": "अमरूद के पेड़ का दर्ज़ी", "kn-IN": "ಪೇರಲ ಮರದ ದರ್ಜಿ" },
  "ajjiya-bus": { "en-IN": "Grandma's Bus", "hi-IN": "दादी की बस", "kn-IN": "ಅಜ್ಜಿಯ ಬಸ್ಸು" },
  "laal-chhatri": { "en-IN": "The Red Umbrella", "hi-IN": "लाल छतरी", "kn-IN": "ಕೆಂಪು ಛತ್ರಿ" },
  "paani-ki-baari": { "en-IN": "Our Turn for Water", "hi-IN": "पानी की बारी", "kn-IN": "ನೀರಿನ ಸರದಿ" },
  "paatti-vadai-kaagam": { "en-IN": "Grandmother's Vada", "hi-IN": "दादी का वड़ा", "kn-IN": "ಅಜ್ಜಿಯ ವಡೆ" },
  "tuntuni-aar-raja": { "en-IN": "Little Tuntuni and the Shiny Coin", "hi-IN": "नन्ही टुनटुनी और चमकता सिक्का", "kn-IN": "ಪುಟ್ಟ ಟುನ್‌ಟುನಿ ಮತ್ತು ಹೊಳೆಯುವ ನಾಣ್ಯ" },
  "matladu-tabelu": { "en-IN": "The Talkative Tortoise", "hi-IN": "बातूनी कछुआ", "kn-IN": "ಮಾತನಾಡುವ ಆಮೆ" },
  "chal-re-bhoplya": { "en-IN": "Grandma's Pumpkin", "hi-IN": "दादी का कद्दू", "kn-IN": "ಅಜ್ಜಿಯ ಕುಂಬಳಕಾಯಿ" },
};

/** A sample's title in each menu language. A family's own title is never translated here. */
export const sampleTitle = (story: Pick<ShelfItem, "id" | "sample">): Words | undefined => (story.sample ? SAMPLES[story.id] : undefined);
