/** Every language Sarvam hears and writes: the 22 scheduled Indian languages, and English. `script` is what Sarvam Translate really returns, and `also` is another common name, for searching. */
export const LANGUAGES: Record<string, { name: string; own: string; script: string; also?: string }> = {
  "hi-IN": { name: "Hindi", own: "हिन्दी", script: "Devanagari" },
  "en-IN": { name: "English", own: "English", script: "Latin" },
  "bn-IN": { name: "Bengali", own: "বাংলা", script: "Bengali", also: "Bangla" },
  "gu-IN": { name: "Gujarati", own: "ગુજરાતી", script: "Gujarati" },
  "kn-IN": { name: "Kannada", own: "ಕನ್ನಡ", script: "Kannada" },
  "ml-IN": { name: "Malayalam", own: "മലയാളം", script: "Malayalam" },
  "mr-IN": { name: "Marathi", own: "मराठी", script: "Devanagari" },
  "od-IN": { name: "Odia", own: "ଓଡ଼ିଆ", script: "Oriya", also: "Oriya" },
  "pa-IN": { name: "Punjabi", own: "ਪੰਜਾਬੀ", script: "Gurmukhi" },
  "ta-IN": { name: "Tamil", own: "தமிழ்", script: "Tamil" },
  "te-IN": { name: "Telugu", own: "తెలుగు", script: "Telugu" },
  "as-IN": { name: "Assamese", own: "অসমীয়া", script: "Bengali" },
  "ur-IN": { name: "Urdu", own: "اردو", script: "Arabic" },
  "brx-IN": { name: "Bodo", own: "बर'", script: "Devanagari" },
  "doi-IN": { name: "Dogri", own: "डोगरी", script: "Devanagari" },
  "kok-IN": { name: "Konkani", own: "कोंकणी", script: "Devanagari" },
  "ks-IN": { name: "Kashmiri", own: "کٲشُر", script: "Arabic" },
  "mai-IN": { name: "Maithili", own: "मैथिली", script: "Devanagari" },
  "mni-IN": { name: "Manipuri", own: "ꯃꯤꯇꯩꯂꯣꯟ", script: "Meetei_Mayek", also: "Meitei Meetei" },
  "ne-IN": { name: "Nepali", own: "नेपाली", script: "Devanagari" },
  "sa-IN": { name: "Sanskrit", own: "संस्कृतम्", script: "Devanagari" },
  "sat-IN": { name: "Santali", own: "ᱥᱟᱱᱛᱟᱲᱤ", script: "Ol_Chiki" },
  "sd-IN": { name: "Sindhi", own: "सिन्धी", script: "Devanagari" },
};

/** Mayura sounds more natural, but knows only these. Sarvam Translate does the rest. */
const MAYURA = ["hi-IN", "en-IN", "bn-IN", "gu-IN", "kn-IN", "ml-IN", "mr-IN", "od-IN", "pa-IN", "ta-IN", "te-IN"];
export const translatorFor = (from: string, to: string) => (MAYURA.includes(from) && MAYURA.includes(to) ? "mayura:v1" : "sarvam-translate:v1");

/** A language's name in that language. */
export const ownName = (code: string) => LANGUAGES[code]?.own ?? code;
