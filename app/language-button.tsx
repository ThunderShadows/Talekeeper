"use client";

import { useEffect, useRef } from "react";
import { LABELLED, loadLabels } from "@/lib/labels";
import { LANGUAGES, ownName } from "@/lib/languages";
import { LanguageGrid } from "./language-grid";
import styles from "./language-grid.module.css";
import { Icon } from "./ui-icon";
import { setLanguage, useLanguage } from "./use-language";

/** A globe and the language's own name. Pressing it opens the languages to choose from. */
export function LanguageButton() {
  const { language, t } = useLanguage();
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="locale" aria-haspopup="dialog" onClick={() => box.current?.showModal()}>
        <Icon name="language" /> <span lang={language}>{ownName(language)}</span>
      </button>
      <dialog ref={box} className={styles.window} aria-labelledby="language-title" onClick={(event) => { if (event.target === box.current) box.current.close(); }}>
        <div className={styles.top}>
          <h2 id="language-title">{t("Choose a language", "भाषा चुनें", "ಭಾಷೆ ಆರಿಸಿ")}</h2>
          <button type="button" className={styles.close} aria-label={t("Close", "बंद करें", "ಮುಚ್ಚಿ")} onClick={() => box.current?.close()}><span aria-hidden="true">×</span></button>
        </div>
        <LanguageGrid codes={LABELLED} chosen={language} onChoose={(code) => { setLanguage(code); box.current?.close(); }} />
      </dialog>
    </>
  );
}

/** Tells screen readers and the browser which language the page is in, and fetches its words. */
export function PageLanguage() {
  const { language } = useLanguage();
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = LANGUAGES[language].script === "Arabic" ? "rtl" : "ltr";
    loadLabels(language).then((ready) => { if (ready) dispatchEvent(new Event("shelf-change")); }, (error) => console.error(error)); // English stays if they can't be fetched.
  }, [language]);
  return null;
}
