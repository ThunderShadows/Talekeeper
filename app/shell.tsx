"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { indianDate, loadReading, parseReading, readingStreak } from "@/lib/reading";
import { backTo, nameOf, returnPage } from "@/lib/return-page";
import { loadScores, parseScores, totalStars } from "@/lib/scores";
import { LanguageButton } from "./language-button";
import { TabMark, Tabs, useScreenChange } from "./movement";
import { Icon } from "./ui-icon";
import { useLanguage } from "./use-language";

/** The screen a book was opened from, so its Back button can return there. Forgotten when the tab closes. */
const FROM = "talekeeper-from";
export const from = () => { try { return sessionStorage.getItem(FROM); } catch { return null; } };

const EVENTS = ["hashchange", "popstate", "storage", "shelf-change", "visibilitychange"];
function subscribe(update: () => void) {
  EVENTS.forEach((name) => addEventListener(name, update));
  return () => EVENTS.forEach((name) => removeEventListener(name, update));
}
const read = () => JSON.stringify({
  hash: location.hash, back: returnPage(from()), stars: totalStars(parseScores(loadScores())), streak: readingStreak(parseReading(loadReading()), indianDate()),
});
const empty = JSON.stringify({ hash: "", back: "/#books", stars: 0, streak: 0 });

/** The same header on every screen, with four tabs. Inside a book there is only a small bar, so the story has the room. */
export function Shell() {
  const path = usePathname();
  const { t } = useLanguage();
  const { hash, back, stars, streak } = JSON.parse(useSyncExternalStore(subscribe, read, () => empty)) as { hash: string; back: string; stars: number; streak: number };
  const inBook = path.startsWith("/read/");

  useEffect(() => {
    const page = path + location.search + hash;
    // A page that isn't known, such as one that wasn't found, is never a place to go back to.
    if (nameOf(page)) try { sessionStorage.setItem(FROM, page); } catch { /* Back goes to the shelf. */ }
    dispatchEvent(new Event("shelf-change")); // The address can change just after the page does.
  }, [path, hash]);

  useScreenChange(hash);

  const today = t("Today", "आज", "ಇಂದು");
  if (inBook) {
    return (
      <header className="bar">
        <Link href={back}><Icon name="back" size={21} />{t(backTo(back))}</Link>
        {nameOf(back) !== nameOf("/") && <Link href="/"><Icon name="home" size={21} />{today}</Link>}
        <LanguageButton />
      </header>
    );
  }

  const home = path === "/";
  const top = () => scrollTo(0, 0);
  const shelf = ["#books", "#family", "#saved"].includes(hash);
  // On the home screen these only change the part after #, and a plain link tells the page about it.
  const go = (part: string, children: React.ReactNode, more: { className?: string; current?: boolean; label?: string } = {}) => {
    const props = { className: more.className, "aria-label": more.label, "aria-current": more.current ? "page" as const : undefined, onClick: top };
    if (more.current && !more.className) children = <>{children}<TabMark /></>;
    return home ? <a href={`#${part}`} {...props}>{children}</a> : <Link href={part === "home" ? "/" : `/#${part}`} {...props}>{children}</Link>;
  };
  const parents = ["/parents", "/setup", "/privacy"].includes(path);
  const Name = home ? "h1" : "p";
  return (
    <header className="mast">
      <Name className="brand">{go("home", <><Icon name="brand" size={50} /><span lang="en">TaleKeeper</span></>)}</Name>
      <Tabs label={t("Main menu", "मुख्य मेनू", "ಮುಖ್ಯ ಮೆನು")}>
        {go("home", <><Icon name="sun" size={21} />{today}</>, { current: home && !shelf && hash !== "#progress" })}
        {go("books", <><Icon name="shelf" size={21} />{t("Shelf", "शेल्फ़", "ಶೆಲ್ಫ್")}</>, { current: home && shelf })}
        <Link href="/record" onClick={top} aria-current={path === "/record" ? "page" : undefined}><Icon name="mic" size={21} />{t("Tell a story", "कहानी सुनाएँ", "ಕಥೆ ಹೇಳಿ")}{path === "/record" && <TabMark />}</Link>
        <Link href="/parents" onClick={top} aria-current={parents ? "page" : undefined}><Icon name="parent" size={21} />{t("Parents", "माता-पिता", "ಪೋಷಕರು")}{parents && <TabMark />}</Link>
      </Tabs>
      {go("progress", <><span>★ {stars}</span>{streak > 0 && <span><Icon name="streak" size={18} />{streak}</span>}</>,
        { className: "chip", current: home && hash === "#progress", label: t(`My progress: ${stars} stars, ${streak} days in a row`, `मेरी प्रगति: ${stars} सितारे, लगातार ${streak} दिन`, `ನನ್ನ ಪ್ರಗತಿ: ${stars} ನಕ್ಷತ್ರ, ಸತತ ${streak} ದಿನ`) })}
      <LanguageButton />
    </header>
  );
}
