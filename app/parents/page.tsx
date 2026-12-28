"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Parent } from "@/lib/account";
import { ACCOUNTS_LIVE, CHILD_IDS, type Child, NOTHING, type Progress, phoneChild, phoneProgress, putOnPhone, setPhoneChild } from "@/lib/profiles";
import { parentView } from "@/lib/parent-view";
import { indianDate, readingStreak } from "@/lib/reading";
import { QUESTIONS, type Setup, chosen, loadSetup, parseSetup } from "@/lib/setup";
import { LanguageButton } from "../language-button";
import { useLanguage } from "../use-language";
import styles from "../setup/setup.module.css";

type Account = typeof import("@/lib/account");
const AGES = QUESTIONS[0].choices;
const GENRE_NAMES = QUESTIONS[1].choices;

/** What this phone knows about its child, a way into setup, and an optional sign-in to keep the reading across phones. */
export default function Parents() {
  const { language, t } = useLanguage();
  /** Kept on the phone, so this part needs no sign-in. Empty until the page has loaded. */
  const [phone, setPhone] = useState<{ progress: Progress; setup: Setup }>();
  useEffect(() => {
    const read = () => setPhone({ progress: phoneProgress(), setup: parseSetup(loadSetup()) });
    read();
    addEventListener("storage", read);
    addEventListener("shelf-change", read);
    return () => {
      removeEventListener("storage", read);
      removeEventListener("shelf-change", read);
    };
  }, []);
  const [account, setAccount] = useState<Account>();
  // undefined while finding out
  const [parent, setParent] = useState<Parent | null>();
  const [agreed, setAgreed] = useState<boolean>();
  const [children, setChildren] = useState<Child[]>([]);
  const [linked, setLinked] = useState<string>();
  /** This phone already saves a child, perhaps another parent's. */
  const [used, setUsed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<"browser" | "failed" | null>(null);
  const [ticked, setTicked] = useState(false);
  const [adding, setAdding] = useState(false);
  /** The child just added, so the page can say it worked. */
  const [added, setAdded] = useState<string>();
  const [name, setName] = useState("");
  const [age, setAge] = useState<string>();
  /** A child's id, or "all". Deleting always asks first. */
  const [deleting, setDeleting] = useState<string>();

  /** Who is signed in now. An answer that arrives after they have changed is dropped. */
  const current = useRef<string>(undefined);
  async function refresh(api: Account, who: Parent) {
    const yes = await api.hasAgreed(who.uid);
    if (yes) await api.sync();
    const theirs = yes ? await api.children(who.uid) : [];
    if (current.current !== who.uid) return;
    setChildren(theirs);
    const link = phoneChild();
    setUsed(!!link);
    setLinked(link?.parent === who.uid ? link.id : undefined);
    setAgreed(yes);
  }

  useEffect(() => {
    let stop = () => {};
    let gone = false;
    // Loaded before the button works, because browsers block a sign-in window that opens long after the tap.
    import("@/lib/account").then((api) => {
      if (gone) return;
      setAccount(api);
      stop = api.watchParent((who) => {
        // Nothing one parent ticked, typed or saw is left for the next.
        current.current = who?.uid;
        const saved = parseSetup(loadSetup());
        setParent(who);
        setAgreed(undefined);
        setTicked(false);
        setChildren([]);
        setLinked(undefined);
        setAdding(false);
        setDeleting(undefined);
        setAdded(undefined);
        setName(saved.nickname ?? "");
        setAge(saved.age);
        if (who) refresh(api, who).catch(() => { if (current.current === who.uid) setProblem("failed"); });
      });
    }).catch(() => setProblem("failed"));
    return () => { gone = true; stop(); };
  }, []);

  /** Runs one step, then shows what's saved now. */
  async function run(step: (api: Account) => Promise<unknown>, then = true) {
    if (!account || busy) return;
    setBusy(true);
    setProblem(null);
    try {
      await step(account);
      if (then && parent) await refresh(account, parent);
      setDeleting(undefined);
    } catch (error) {
      const code = (error as { code?: string })?.code ?? "";
      console.error("Parent account:", code || (error as Error)?.name);
      if (!/popup-closed|cancelled-popup/.test(code)) setProblem(/popup-blocked|not-supported|unauthorized-domain|web-storage|disallowed/.test(code) ? "browser" : "failed");
    } finally { setBusy(false); }
  }

  const forget = () => { putOnPhone(NOTHING); setPhoneChild(null); };
  const remove = (which: string) => run(async (api) => {
    setAdded(undefined);
    if (which === "all") {
      await api.deleteEverything(parent!);
      if (linked) forget();
    } else {
      await api.deleteChild(parent!.uid, which);
      if (which === linked) forget();
    }
  }, which !== "all");
  /**
   * Saves the child this phone has now, then switches it. An unlinked phone's reading joins the chosen child.
   * If the phone was another parent's, their child's reading is already saved with them and is only cleared here.
   */
  const useHere = (child: Child) => run(async (api) => {
    setAdded(undefined);
    if (phoneChild()) { await api.sync(); putOnPhone(NOTHING); }
    setPhoneChild({ parent: parent!.uid, id: child.id, key: child.key });
    await api.sync();
  });
  const add = () => run(async (api) => {
    setAdded(undefined);
    const used = !!phoneChild();
    if (used) await api.sync();
    const start = used ? NOTHING : phoneProgress();
    await api.addChild(parent!.uid, name.trim().slice(0, 30), age, start);
    if (used) putOnPhone(NOTHING);
    setAdding(false);
    setAdded(name.trim());
    setName("");
  });

  const about = (progress: Progress) => {
    const { finished, days, stars, strong, often } = parentView(progress);
    const streak = readingStreak(progress.days, indianDate());
    const says = {
      remember: t("Remembers events well", "घटनाएँ अच्छी तरह याद रखते हैं", "ಘಟನೆಗಳನ್ನು ಚೆನ್ನಾಗಿ ನೆನಪಿಡುತ್ತಾರೆ"),
      detail: t("Notices names and details", "नाम और छोटी बातें ध्यान में रखते हैं", "ಹೆಸರು ಮತ್ತು ವಿವರಗಳನ್ನು ಗಮನಿಸುತ್ತಾರೆ"),
      feeling: t("Understands how characters feel", "पात्रों की भावनाएँ समझते हैं", "ಪಾತ್ರಗಳ ಭಾವನೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತಾರೆ"),
    };
    const genre = GENRE_NAMES.find(({ value }) => value === often)?.label[language];
    const lines = [...strong.map((kind) => says[kind]), ...(genre ? [t("Often reads: ", "अक्सर पढ़ते हैं: ", "ಹೆಚ್ಚಾಗಿ ಓದುವುದು: ") + genre] : [])];
    return (
      <>
        <p>{t("Stories finished", "पूरी कहानियाँ", "ಓದಿದ ಕಥೆಗಳು")}: {finished} · {t("Days read", "पढ़ने के दिन", "ಓದಿದ ದಿನಗಳು")}: {days} · ★ {stars}{streak > 0 && <> · {t(streak === 1 ? "1 day in a row" : `${streak} days in a row`, `${streak} दिन लगातार`, `ಸತತ ${streak} ದಿನ`)}</>}</p>
        {lines.map((line) => <p key={line}><strong style={{ fontSize: "inherit" }}>{line}</strong></p>)}
        <p className={styles.privacy}>{lines.length ? t("From first answers after each story, and the stories they finish.", "हर कहानी के बाद के पहले जवाबों और पूरी की गई कहानियों से।", "ಪ್ರತಿ ಕಥೆಯ ನಂತರದ ಮೊದಲ ಉತ್ತರಗಳು ಮತ್ತು ಓದಿ ಮುಗಿಸಿದ ಕಥೆಗಳಿಂದ.")
          : t("More will show here after a few more stories.", "कुछ और कहानियों के बाद यहाँ और दिखेगा।", "ಇನ್ನೂ ಕೆಲವು ಕಥೆಗಳ ನಂತರ ಇಲ್ಲಿ ಹೆಚ್ಚು ಕಾಣಿಸುತ್ತದೆ.")}</p>
      </>
    );
  };

  const privacy = <Link className={`back ${styles.privacy}`} href="/privacy">{t("How we keep your family's information", "हम आपके परिवार की जानकारी कैसे रखते हैं", "ನಿಮ್ಮ ಕುಟುಂಬದ ಮಾಹಿತಿಯನ್ನು ಹೇಗೆ ಇಡುತ್ತೇವೆ")}</Link>;
  const sure = (which: string, text: string) => (
    <div className={styles.confirm} role="alertdialog" aria-label={text}>
      <p>{text}</p>
      <button className="button" disabled={busy} onClick={() => void remove(which)}>{t("Yes, delete", "हाँ, मिटाएँ", "ಹೌದು, ಅಳಿಸಿ")}</button>
      <button className="button quiet" disabled={busy} onClick={() => setDeleting(undefined)}>{t("No, keep it", "नहीं, रहने दें", "ಬೇಡ, ಇರಲಿ")}</button>
    </div>
  );

  return (
    <main lang={language}>
      <div className={styles.setup}>
        <div className={styles.top}>
          <Link className="back" href="/">← {t("All stories", "सब कहानियाँ", "ಎಲ್ಲಾ ಕಥೆಗಳು")}</Link>
          <LanguageButton />
        </div>
        <h1>{t("For parents", "माता-पिता के लिए", "ಪೋಷಕರಿಗಾಗಿ")}</h1>
        <section className={styles.confirm}>
          <strong>{phone?.setup.nickname || t("On this phone", "इस फ़ोन पर", "ಈ ಫೋನ್‌ನಲ್ಲಿ")}</strong>
          {phone && !linked && about(phone.progress)}
          <p>{t("Chosen for your child", "बच्चे के लिए चुना गया", "ಮಗುವಿಗಾಗಿ ಆರಿಸಿದ್ದು")}: {(phone && chosen(phone.setup, language).join(" · ")) || t("nothing yet", "अभी कुछ नहीं", "ಇನ್ನೂ ಏನೂ ಇಲ್ಲ")}</p>
          <Link className="button" href="/setup?from=parents">{phone?.setup.finished ? t("Change these choices", "ये पसंद बदलें", "ಈ ಆಯ್ಕೆಗಳನ್ನು ಬದಲಿಸಿ") : t("Set up for my child", "मेरे बच्चे के लिए चुनें", "ನನ್ನ ಮಗುವಿಗಾಗಿ ಹೊಂದಿಸಿ")}</Link>
          <Link className="button quiet" href="/">{t("Go to today's story", "आज की कहानी पर जाएँ", "ಇಂದಿನ ಕಥೆಗೆ ಹೋಗಿ")}</Link>
          <p className={styles.privacy}>{phone && phoneChild()
            ? t("This is saved on this phone, and in the account of the parent who agreed to it.", "यह इस फ़ोन में सेव है, और सहमति देने वाले माता-पिता के खाते में भी।", "ಇದು ಈ ಫೋನ್‌ನಲ್ಲಿ ಮತ್ತು ಒಪ್ಪಿಗೆ ನೀಡಿದ ಪೋಷಕರ ಖಾತೆಯಲ್ಲಿ ಉಳಿದಿದೆ.")
            : t("This is saved only on this phone.", "यह सिर्फ़ इसी फ़ोन में सेव है।", "ಇದು ಈ ಫೋನ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿದಿದೆ.")}</p>
        </section>

        <h2>{t("Keep it on every phone (optional)", "हर फ़ोन पर रखें (ज़रूरी नहीं)", "ಎಲ್ಲಾ ಫೋನ್‌ಗಳಲ್ಲಿ ಇರಿಸಿ (ಬೇಕಿದ್ದರೆ)")}</h2>
        {!ACCOUNTS_LIVE && <p className={styles.confirm}>{t("We're still testing sign-in. Please use a made-up name.", "साइन इन अभी परखा जा रहा है। कृपया बनावटी नाम लिखें।", "ಸೈನ್ ಇನ್ ಅನ್ನು ಇನ್ನೂ ಪರೀಕ್ಷಿಸುತ್ತಿದ್ದೇವೆ. ದಯವಿಟ್ಟು ಕಾಲ್ಪನಿಕ ಹೆಸರು ಬಳಸಿ.")}</p>}
        {problem && <p className={styles.trouble} role="alert">{problem === "browser"
          ? t("Google sign-in can't open here. Open this page in Chrome or Safari.", "यहाँ Google साइन-इन नहीं खुल सकता। यह पन्ना Chrome या Safari में खोलें।", "ಇಲ್ಲಿ Google ಸೈನ್-ಇನ್ ತೆರೆಯುವುದಿಲ್ಲ. ಈ ಪುಟವನ್ನು Chrome ಅಥವಾ Safari ನಲ್ಲಿ ತೆರೆಯಿರಿ.")
          : t("That didn't work. Check the internet and try again.", "यह नहीं हो सका। इंटरनेट देखकर फिर कोशिश करें।", "ಅದು ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.")}</p>}

        {parent === null && <>
          <p>{t("Sign in to keep your child's reading and stars if you change phones. You don't need this to read or record stories.", "साइन इन करने पर फ़ोन बदलने पर भी बच्चे की पढ़ाई और सितारे बने रहते हैं। कहानी पढ़ने या रिकॉर्ड करने के लिए इसकी ज़रूरत नहीं है।", "ಸೈನ್ ಇನ್ ಮಾಡಿದರೆ, ಫೋನ್ ಬದಲಿಸಿದರೂ ಮಗುವಿನ ಓದು ಮತ್ತು ನಕ್ಷತ್ರಗಳು ಉಳಿಯುತ್ತವೆ. ಕಥೆ ಓದಲು ಅಥವಾ ರೆಕಾರ್ಡ್ ಮಾಡಲು ಇದು ಬೇಕಿಲ್ಲ.")}</p>
          <button className="button" disabled={busy} onClick={() => void run((api) => api.signIn(), false)}>{t("Sign in with Google", "Google से साइन इन करें", "Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ")}</button>
        </>}

        {parent === undefined && !problem && <p role="status">{t("One moment…", "एक पल…", "ಒಂದು ಕ್ಷಣ…")}</p>}

        {parent && agreed === false && <>
          <p>{t("If you agree, we save your email and the name and picture on your Google account, your child's first name or nickname, age group, and what they read and answer. We never save children's voices, and there are no ads.", "आपकी सहमति होने पर हम आपका ईमेल, आपके Google खाते का नाम और तस्वीर, बच्चे का पहला नाम या उपनाम, आयु वर्ग, और वे क्या पढ़ते और जवाब देते हैं, यह सेव करते हैं। हम बच्चों की आवाज़ कभी सेव नहीं करते, और कोई विज्ञापन नहीं है।", "ನೀವು ಒಪ್ಪಿದರೆ, ನಿಮ್ಮ ಇಮೇಲ್, ನಿಮ್ಮ Google ಖಾತೆಯ ಹೆಸರು ಮತ್ತು ಚಿತ್ರ, ಮಗುವಿನ ಮೊದಲ ಹೆಸರು ಅಥವಾ ಅಡ್ಡಹೆಸರು, ವಯಸ್ಸಿನ ಗುಂಪು, ಮತ್ತು ಅವರು ಓದಿದ್ದು ಹಾಗೂ ಉತ್ತರಿಸಿದ್ದನ್ನು ಉಳಿಸುತ್ತೇವೆ. ಮಕ್ಕಳ ಧ್ವನಿಯನ್ನು ಎಂದಿಗೂ ಉಳಿಸುವುದಿಲ್ಲ, ಜಾಹೀರಾತುಗಳೂ ಇಲ್ಲ.")}</p>
          {privacy}
          <label className={styles.confirm} style={{ gridTemplateColumns: "2rem 1fr", alignItems: "center" }}>
            <input type="checkbox" checked={ticked} onChange={(event) => setTicked(event.target.checked)} style={{ width: "1.75rem", height: "1.75rem" }} />
            {t("I am the parent and agree TaleKeeper stores my child's reading results to personalise stories.", "मैं माता/पिता हूँ और सहमत हूँ कि TaleKeeper कहानियाँ मेरे बच्चे के अनुसार चुनने के लिए उसकी पढ़ाई के नतीजे सेव करे।", "ನಾನು ಪೋಷಕ. ಕಥೆಗಳನ್ನು ನನ್ನ ಮಗುವಿಗೆ ಹೊಂದಿಸಲು TaleKeeper ಅವರ ಓದಿನ ಫಲಿತಾಂಶಗಳನ್ನು ಉಳಿಸಲು ಒಪ್ಪುತ್ತೇನೆ.")}
          </label>
          <button className="button" disabled={!ticked || busy} onClick={() => void run((api) => api.agree(parent.uid))}>{t("I agree", "मैं सहमत हूँ", "ನಾನು ಒಪ್ಪುತ್ತೇನೆ")}</button>
          <button className="button quiet" disabled={busy} onClick={() => void run((api) => api.decline(parent), false)}>{t("No, sign me out", "नहीं, साइन आउट करें", "ಬೇಡ, ಸೈನ್ ಔಟ್ ಮಾಡಿ")}</button>
        </>}

        {parent && agreed && <>
          {added && linked && <p role="status"><strong>✓ {t(`${added} is saved.`, `${added} की जानकारी सेव हो गई।`, `${added} ಮಾಹಿತಿ ಉಳಿದಿದೆ.`)}</strong> {t("Their reading and stars from now on are saved too.", "अब से उनकी पढ़ाई और सितारे भी सेव होंगे।", "ಇನ್ನು ಮುಂದೆ ಅವರ ಓದು ಮತ್ತು ನಕ್ಷತ್ರಗಳೂ ಉಳಿಯುತ್ತವೆ.")}</p>}
          {children.map((child) => (
            <section key={child.id} className={styles.confirm}>
              <strong>{child.name}</strong>
              {child.age && <p>{AGES.find(({ value }) => value === child.age)?.label[language]}</p>}
              {about(child.progress)}
              {child.id === linked ? <><p>✓ {t("Reading on this phone", "इस फ़ोन पर पढ़ रहे हैं", "ಈ ಫೋನ್‌ನಲ್ಲಿ ಓದುತ್ತಿದ್ದಾರೆ")}</p>
                  <Link className="button" href="/">{t("Go to today's story", "आज की कहानी पर जाएँ", "ಇಂದಿನ ಕಥೆಗೆ ಹೋಗಿ")}</Link></>
                : <button className="button quiet" disabled={busy} onClick={() => void useHere(child)}>{t("Use on this phone", "इस फ़ोन पर चुनें", "ಈ ಫೋನ್‌ನಲ್ಲಿ ಬಳಸಿ")}</button>}
              {deleting === child.id ? sure(child.id, t(`Delete everything saved about ${child.name}? This can't be undone.`, `${child.name} के बारे में सेव सब कुछ मिटाएँ? इसे वापस नहीं लाया जा सकता।`, `${child.name} ಬಗ್ಗೆ ಉಳಿಸಿದ ಎಲ್ಲವನ್ನೂ ಅಳಿಸಬೇಕೆ? ಇದನ್ನು ಮರಳಿ ಪಡೆಯಲಾಗದು.`))
                : <button className={styles.link} disabled={busy} onClick={() => setDeleting(child.id)}>{t("Delete my child's data", "मेरे बच्चे का डेटा मिटाएँ", "ನನ್ನ ಮಗುವಿನ ಡೇಟಾ ಅಳಿಸಿ")}</button>}
            </section>
          ))}
          {used && !linked && <p className={styles.trouble}>{t("This phone was saving another parent's child. If you choose or add a child here, anything that child read since that parent signed out is lost.", "यह फ़ोन किसी और माता-पिता के बच्चे की पढ़ाई सेव कर रहा था। यहाँ बच्चा चुनने या जोड़ने पर, उनके साइन आउट के बाद की उस बच्चे की पढ़ाई मिट जाएगी।", "ಈ ಫೋನ್ ಬೇರೆ ಪೋಷಕರ ಮಗುವಿನ ಓದನ್ನು ಉಳಿಸುತ್ತಿತ್ತು. ಇಲ್ಲಿ ಮಗುವನ್ನು ಆರಿಸಿದರೆ ಅಥವಾ ಸೇರಿಸಿದರೆ, ಆ ಪೋಷಕರು ಸೈನ್ ಔಟ್ ಮಾಡಿದ ನಂತರ ಆ ಮಗು ಓದಿದ್ದು ಅಳಿಸಿಹೋಗುತ್ತದೆ.")}</p>}
          {!used && children.length > 0 && !adding && <p className={styles.privacy}>{t("If you choose a child, the reading already on this phone is added to theirs.", "बच्चा चुनने पर इस फ़ोन की पढ़ाई उसके साथ जुड़ जाएगी।", "ಮಗುವನ್ನು ಆರಿಸಿದರೆ, ಈ ಫೋನ್‌ನಲ್ಲಿರುವ ಓದು ಅವರದಕ್ಕೆ ಸೇರುತ್ತದೆ.")}</p>}
          {(adding || !children.length) ? (
            <form className={styles.nickname} onSubmit={(event) => { event.preventDefault(); void add(); }}>
              <label>{t("Child's first name or nickname", "बच्चे का पहला नाम या उपनाम", "ಮಗುವಿನ ಮೊದಲ ಹೆಸರು ಅಥವಾ ಅಡ್ಡಹೆಸರು")}
                <input value={name} maxLength={30} required autoComplete="off" onChange={(event) => setName(event.target.value)} />
              </label>
              <div className={`${styles.tiles} ${styles.three}`}>
                {AGES.map(({ value, label }) => <button key={value} type="button" aria-pressed={age === value} onClick={() => setAge(value)}>{label[language]}</button>)}
              </div>
              <p className={styles.privacy}>{used ? t("This phone will start fresh for this child.", "इस बच्चे के लिए यह फ़ोन नई शुरुआत करेगा।", "ಈ ಮಗುವಿಗಾಗಿ ಈ ಫೋನ್ ಹೊಸದಾಗಿ ಆರಂಭಿಸುತ್ತದೆ.") : t("The reading already on this phone will be saved for this child.", "इस फ़ोन पर अब तक की पढ़ाई इस बच्चे के लिए सेव होगी।", "ಈ ಫೋನ್‌ನಲ್ಲಿ ಈಗಾಗಲೇ ಇರುವ ಓದು ಈ ಮಗುವಿಗಾಗಿ ಉಳಿಯುತ್ತದೆ.")}</p>
              <button className="button" disabled={busy || !name.trim()}>{t("Save this child", "इस बच्चे को सेव करें", "ಈ ಮಗುವನ್ನು ಉಳಿಸಿ")}</button>
            </form>
          ) : children.length < CHILD_IDS.length && <button className="button quiet" disabled={busy} onClick={() => { setAdding(true); setName(""); setAge(undefined); }}>{t("Add another child", "एक और बच्चा जोड़ें", "ಇನ್ನೊಂದು ಮಗುವನ್ನು ಸೇರಿಸಿ")}</button>}
          <p className={styles.privacy}>{parent.email}</p>
          <button className="button quiet" disabled={busy} onClick={() => void run(async (api) => { await api.sync(); await api.leave(); }, false)}>{t("Sign out", "साइन आउट", "ಸೈನ್ ಔಟ್")}</button>
          {deleting === "all" ? sure("all", t("Delete your account and every child's data? This can't be undone.", "अपना खाता और सब बच्चों का डेटा मिटाएँ? इसे वापस नहीं लाया जा सकता।", "ನಿಮ್ಮ ಖಾತೆ ಮತ್ತು ಎಲ್ಲಾ ಮಕ್ಕಳ ಡೇಟಾ ಅಳಿಸಬೇಕೆ? ಇದನ್ನು ಮರಳಿ ಪಡೆಯಲಾಗದು."))
            : <button className={styles.link} disabled={busy} onClick={() => setDeleting("all")}>{t("Delete my account", "मेरा खाता मिटाएँ", "ನನ್ನ ಖಾತೆ ಅಳಿಸಿ")}</button>}
        </>}
        {!(parent && agreed === false) && privacy}
      </div>
    </main>
  );
}
