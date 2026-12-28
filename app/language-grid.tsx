"use client";

import { useEffect, useState } from "react";
import { LANGUAGES, ownName } from "@/lib/languages";
import styles from "./language-grid.module.css";
import { useLanguage } from "./use-language";

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** One language to choose, or several when `chosen` is a list, each in its own script. The phone's own languages come first, and a long list can be searched. */
export function LanguageGrid({ codes, chosen, onChoose }: { codes: string[]; chosen?: string | string[]; onChoose: (code: string) => void }) {
  const { language, t } = useLanguage();
  const [search, setSearch] = useState("");
  const [phone, setPhone] = useState<string[]>([]); // The server can't know these.
  useEffect(() => setPhone(navigator.languages.map((code) => code.toLowerCase().split("-")[0])), []);

  const wanted = plain(search.trim());
  const found = codes.filter((code) => !wanted || [ownName(code), LANGUAGES[code]?.name ?? "", LANGUAGES[code]?.also ?? "", code].some((name) => plain(name).includes(wanted)));
  const usual = (code: string) => code === language || phone.includes(code.split("-")[0]) || (phone.includes("or") && code === "od-IN");
  const long = codes.length > 6;
  const first = long && !wanted ? found.filter(usual) : [];
  const buttons = (some: string[]) => (
    <div className={styles.grid}>
      {some.map((code) => (
        <button key={code} type="button" aria-pressed={chosen === undefined ? undefined : [chosen].flat().includes(code)} onClick={() => onChoose(code)}>
          <span lang={code} dir="auto">{ownName(code)}</span>
          {code !== "en-IN" && <small lang="en">{LANGUAGES[code]?.name}</small>}
        </button>
      ))}
    </div>
  );
  return (
    <>
      {long && (
        <label className={styles.search}>{t("Search languages", "भाषा खोजें", "ಭಾಷೆ ಹುಡುಕಿ")}
          <input type="search" value={search} autoComplete="off" onChange={(event) => setSearch(event.target.value)} />
        </label>
      )}
      {first.length > 0 && <><p className={styles.group}>{t("Suggested for you", "आपके लिए सुझाव", "ನಿಮಗಾಗಿ ಸಲಹೆ")}</p>{buttons(first)}<p className={styles.group}>{t("More languages", "और भाषाएँ", "ಇನ್ನಷ್ಟು ಭಾಷೆಗಳು")}</p></>}
      {buttons(found.filter((code) => !first.includes(code)))}
      {!found.length && <p role="status">{t("No language found", "कोई भाषा नहीं मिली", "ಯಾವ ಭಾಷೆಯೂ ಸಿಗಲಿಲ್ಲ")}</p>}
    </>
  );
}
