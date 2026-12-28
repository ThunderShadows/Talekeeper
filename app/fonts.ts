import {
  Noto_Nastaliq_Urdu, Noto_Sans_Bengali, Noto_Sans_Gujarati, Noto_Sans_Gurmukhi, Noto_Sans_Kannada, Noto_Sans_Malayalam,
  Noto_Sans_Meetei_Mayek, Noto_Sans_Ol_Chiki, Noto_Sans_Oriya, Noto_Sans_Tamil, Noto_Sans_Telugu,
} from "next/font/google";

// Some computers and older phones have no letters for these scripts. The files are served from our own site, and a
// browser fetches one only when its letters are on the screen. Baloo has the Devanagari letters.
const bengali = Noto_Sans_Bengali({ variable: "--bengali", preload: false, adjustFontFallback: false });
const gujarati = Noto_Sans_Gujarati({ variable: "--gujarati", preload: false, adjustFontFallback: false });
const gurmukhi = Noto_Sans_Gurmukhi({ variable: "--gurmukhi", preload: false, adjustFontFallback: false });
const kannada = Noto_Sans_Kannada({ variable: "--kannada", preload: false, adjustFontFallback: false });
const malayalam = Noto_Sans_Malayalam({ variable: "--malayalam", preload: false, adjustFontFallback: false });
const meetei = Noto_Sans_Meetei_Mayek({ variable: "--meetei", preload: false, adjustFontFallback: false });
const nastaliq = Noto_Nastaliq_Urdu({ variable: "--nastaliq", preload: false, adjustFontFallback: false });
const olChiki = Noto_Sans_Ol_Chiki({ variable: "--ol-chiki", preload: false, adjustFontFallback: false });
const oriya = Noto_Sans_Oriya({ variable: "--oriya", preload: false, adjustFontFallback: false });
const tamil = Noto_Sans_Tamil({ variable: "--tamil", preload: false, adjustFontFallback: false });
const telugu = Noto_Sans_Telugu({ variable: "--telugu", preload: false, adjustFontFallback: false });

export const scriptFonts = [bengali, gujarati, gurmukhi, kannada, malayalam, meetei, nastaliq, olChiki, oriya, tamil, telugu].map((font) => font.variable).join(" ");
