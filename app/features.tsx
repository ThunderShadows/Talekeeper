"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { ShelfItem } from "@/lib/shelf";
import { sampleTitle } from "@/lib/titles";
import { W } from "@/lib/words";
import { useInvitation } from "./ask-grandparent";
import { useStoryLink } from "./share-story";
import { Icon } from "./ui-icon";
import { useLanguage } from "./use-language";

/** What TaleKeeper can do, one tap from each. A card opens the real thing, never a page about it. */
export function Features({ today }: { today: ShelfItem }) {
  const { language, t } = useLanguage();
  const names = sampleTitle(today);
  const ask = useInvitation();
  // Every sample is ready in the menu languages. A family's book is sent as it was told.
  const share = useStoryLink(names ? { ...today, title: t(names), language } : today);
  const cards: { icon: Parameters<typeof Icon>[0]["name"]; to?: string; title: string; about: string }[] = [
    { icon: "mic", to: "/record", title: t("Record a family story", "परिवार की कहानी रिकॉर्ड करें", "ಕುಟುಂಬದ ಕಥೆ ರೆಕಾರ್ಡ್ ಮಾಡಿ"),
      about: t("Just talk. It becomes a book that reads itself aloud.", "बस बोलिए। वह एक किताब बन जाती है, जो खुद पढ़कर सुनाती है।", "ಮಾತಾಡಿದರೆ ಸಾಕು. ಅದು ತಾನೇ ಓದಿ ಹೇಳುವ ಪುಸ್ತಕವಾಗುತ್ತದೆ.") },
    { icon: "whatsapp", to: ask, title: t("Ask a grandparent on WhatsApp", "WhatsApp पर दादा-दादी या नाना-नानी से कहें", "WhatsApp ನಲ್ಲಿ ಅಜ್ಜ-ಅಜ್ಜಿಯನ್ನು ಕೇಳಿ"),
      about: t("They open your link and tell a story. No sign-in.", "वे आपका लिंक खोलकर कहानी सुनाते हैं। साइन इन नहीं करना पड़ता।", "ಅವರು ನಿಮ್ಮ ಲಿಂಕ್ ತೆರೆದು ಕಥೆ ಹೇಳುತ್ತಾರೆ. ಸೈನ್ ಇನ್ ಬೇಕಿಲ್ಲ.") },
    { icon: "whatsapp", to: share, title: t("Share today's story on WhatsApp", "आज की कहानी WhatsApp पर भेजें", "ಇಂದಿನ ಕಥೆಯನ್ನು WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ"),
      about: !today.sample ? t(W.anyoneOpens) : t("Family can open the book from your message.", "परिवार आपके संदेश से किताब खोल सकता है।", "ಕುಟುಂಬದವರು ನಿಮ್ಮ ಸಂದೇಶದಿಂದಲೇ ಪುಸ್ತಕ ತೆರೆಯಬಹುದು.") },
    { icon: "language", to: `/read/${today.id}#languages`, title: t("Read in 11 languages", "11 भाषाओं में पढ़ें", "11 ಭಾಷೆಗಳಲ್ಲಿ ಓದಿ"),
      about: t("Sarvam translates a book and reads it aloud.", "Sarvam किताब का अनुवाद करके उसे पढ़कर सुनाता है।", "Sarvam ಪುಸ್ತಕವನ್ನು ಅನುವಾದಿಸಿ ಓದಿ ಹೇಳುತ್ತದೆ.") },
    { icon: "trophy", to: `/read/${today.id}#quiz`, title: t("Answer and win stars", "जवाब दें, सितारे पाएँ", "ಉತ್ತರಿಸಿ, ನಕ್ಷತ್ರ ಗಳಿಸಿ"),
      about: t("Two questions a story, by tapping or speaking.", "हर कहानी पर दो सवाल, छूकर या बोलकर।", "ಪ್ರತಿ ಕಥೆಗೆ ಎರಡು ಪ್ರಶ್ನೆ, ಒತ್ತಿ ಅಥವಾ ಮಾತಿನಲ್ಲಿ.") },
    { icon: "parent", to: "/parents", title: t("See how your child is doing", "देखें, बच्चा कैसा पढ़ रहा है", "ನಿಮ್ಮ ಮಗುವಿನ ಓದು ನೋಡಿ"),
      about: t("Stories, stars and what they remember, for parents.", "माता-पिता के लिए: कहानियाँ, सितारे और क्या याद रहा।", "ಪೋಷಕರಿಗಾಗಿ: ಕಥೆಗಳು, ನಕ್ಷತ್ರಗಳು ಮತ್ತು ನೆನಪಿರುವುದು.") },
  ];
  return (
    <section aria-labelledby="features">
      <div className="section-title"><h2 id="features">{t("What you can do here", "यहाँ आप क्या कर सकते हैं", "ಇಲ್ಲಿ ಏನೇನು ಮಾಡಬಹುದು")}</h2></div>
      <ul className="features">
        {cards.map(({ icon, to, title, about }) => {
          const inside: ReactNode = <><span className="badge"><Icon name={icon} size={28} /></span><span><strong>{title}</strong>{about}</span></>;
          return <li key={title}>{icon === "whatsapp" ? <a href={to} target="_blank" rel="noopener noreferrer">{inside}</a> : <Link href={to!}>{inside}</Link>}</li>;
        })}
      </ul>
    </section>
  );
}
