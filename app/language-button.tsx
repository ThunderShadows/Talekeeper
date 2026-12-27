"use client";

import { useEffect } from "react";
import { SETUP_LANGUAGES, type SetupLanguage } from "@/lib/setup";
import { Icon } from "./ui-icon";
import { setLanguage, useLanguage } from "./use-language";

/** A globe and the language's own name. The phone's own list opens when it is pressed. */
export function LanguageButton({ onChange }: { onChange?: () => void }) {
  const { language, t } = useLanguage();
  return (
    <label className="locale">
      <Icon name="language" /> {SETUP_LANGUAGES[language]}
      <select value={language} aria-label={t("Language", "भाषा", "ಭಾಷೆ")} onChange={(event) => { onChange?.(); setLanguage(event.target.value as SetupLanguage); }}>
        {Object.entries(SETUP_LANGUAGES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
      </select>
    </label>
  );
}

/** Tells screen readers and the browser which language the page is in. */
export function PageLanguage() {
  const { language } = useLanguage();
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  return null;
}
