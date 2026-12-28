import type { Words } from "./setup";

const say = (en: string, hi: string, kn: string): Words => ({ "en-IN": en, "hi-IN": hi, "kn-IN": kn });

/** Words used on the reading screens, in the three menu languages. One list, so a reader of each language can check it. */
export const W = {
  tryAgain: say("Try again", "फिर से कोशिश करें", "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ"),
  allowMic: say("Allow the microphone", "माइक की अनुमति दें", "ಮೈಕ್‌ಗೆ ಅನುಮತಿ ನೀಡಿ"),
  privacy: say("Privacy", "गोपनीयता", "ಗೌಪ್ಯತೆ"),
  illustration: say("Illustration: OpenAI image generator", "चित्र: OpenAI image generator", "ಚಿತ್ರ: OpenAI image generator"),
  /** Added after the English label from decision 8, which always shows. */
  sample: say("", " · नमूना कहानी", " · ಮಾದರಿ ಕಥೆ"),
  madeFor: say("Made for: ", "पसंद के हिसाब से: ", "ಆಯ್ಕೆಗೆ ತಕ್ಕಂತೆ: "),

  notFound: say("We can't find this page", "यह पन्ना नहीं मिला", "ಈ ಪುಟ ಸಿಗಲಿಲ್ಲ"),
  notFoundWhy: say("The link may be old or cut short.", "लिंक पुराना या अधूरा हो सकता है।", "ಲಿಂಕ್ ಹಳೆಯದಾಗಿರಬಹುದು ಅಥವಾ ಅರ್ಧವಾಗಿರಬಹುದು."),
  toToday: say("Go to today's story", "आज की कहानी पर जाएँ", "ಇಂದಿನ ಕಥೆಗೆ ಹೋಗಿ"),
  tellStory: say("Tell a story", "कहानी सुनाएँ", "ಕಥೆ ಹೇಳಿ"),
  toShelf: say("Go to the shelf", "शेल्फ़ पर जाएँ", "ಶೆಲ್ಫ್‌ಗೆ ಹೋಗಿ"),

  previous: say("Previous", "पिछला पन्ना", "ಹಿಂದಿನ ಪುಟ"),
  next: say("Next", "आगे", "ಮುಂದೆ"),
  listenSoon: say("Listening coming soon", "सुनने की सुविधा जल्द आ रही है", "ಕೇಳುವ ಸೌಲಭ್ಯ ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ"),
  listen: say("Listen", "सुनें", "ಕೇಳಿ"),
  pause: say("Pause", "रोकें", "ನಿಲ್ಲಿಸಿ"),
  startQuiz: say("Start the quiz", "क्विज़ शुरू करें", "ಪ್ರಶ್ನೆ ಆಟ ಆರಂಭಿಸಿ"),
  noSound: say("The sound didn't play. Check the internet and press again.", "आवाज़ नहीं चली। इंटरनेट देखकर दोबारा दबाइए।", "ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ನೋಡಿ ಮತ್ತೆ ಒತ್ತಿ."),
  theEnd: say("The end. Well done!", "कहानी पूरी हुई। शाबाश!", "ಕಥೆ ಮುಗಿಯಿತು. ಶಭಾಷ್!"),
  nextStory: say("Next story", "अगली कहानी", "ಮುಂದಿನ ಕಥೆ"),
  backToShelf: say("Back to Shelf", "शेल्फ़ पर वापस", "ಶೆಲ್ಫ್‌ಗೆ ಹಿಂತಿರುಗಿ"),
  readAgain: say("Read again", "फिर से पढ़ें", "ಮತ್ತೆ ಓದಿ"),
  seeProgress: say("See my progress", "मेरी प्रगति देखें", "ನನ್ನ ಪ್ರಗತಿ ನೋಡಿ"),

  storyCheck: say("Story check", "कहानी का खेल", "ಪ್ರಶ್ನೆ ಆಟ"),
  nextQuestion: say("Next question", "अगला सवाल", "ಮುಂದಿನ ಪ್ರಶ್ನೆ"),
  seeStars: say("See my stars", "मेरे सितारे देखें", "ನನ್ನ ನಕ್ಷತ್ರಗಳನ್ನು ನೋಡಿ"),
  right: say("Well done!", "बिल्कुल सही!", "ಸರಿಯಾದ ಉತ್ತರ!"),
  answer: say("Answer", "सही जवाब", "ಸರಿ ಉತ್ತರ"),
  forTrying: say("For trying", "कोशिश के लिए", "ಪ್ರಯತ್ನಕ್ಕಾಗಿ"),
  allRight: say("You got them all!", "वाह! सारे जवाब सही!", "ವಾಹ್! ಎಲ್ಲಾ ಉತ್ತರಗಳೂ ಸರಿ!"),
  tried: say("Thanks for playing!", "शाबाश! आपने कोशिश की।", "ಶಭಾಷ್! ನೀವು ಪ್ರಯತ್ನಿಸಿದಿರಿ."),
  playAgain: say("Play again", "फिर से खेलें", "ಮತ್ತೆ ಆಡಿ"),

  sayAnswer: say("Say your answer", "बोलकर जवाब दीजिए", "ಮಾತಿನಲ್ಲಿ ಉತ್ತರಿಸಿ"),
  listening: say("Listening. Press when you're done", "सुन रहे हैं… बोलकर दबाइए", "ಕೇಳುತ್ತಿದ್ದೇವೆ. ಮುಗಿದಾಗ ಒತ್ತಿ"),
  checking: say("Checking your answer…", "समझ रहे हैं…", "ಉತ್ತರ ನೋಡುತ್ತಿದ್ದೇವೆ…"),
  micOff: say("The microphone is off. Tap an answer.", "माइक बंद है। जवाब दबाकर चुनिए।", "ಮೈಕ್ ಆಫ್ ಆಗಿದೆ. ಉತ್ತರವನ್ನು ಒತ್ತಿ."),
  unclear: say("I didn't catch that. Say it again, or tap an answer.", "ठीक से समझ नहीं आया। फिर से बोलिए या जवाब दबाकर चुनिए।", "ಸರಿಯಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳಿ, ಅಥವಾ ಉತ್ತರವನ್ನು ಒತ್ತಿ."),
  cantListen: say("I can't listen right now. Tap an answer.", "अभी सुन नहीं पा रहे। जवाब दबाकर चुनिए।", "ಈಗ ಕೇಳಲು ಆಗುತ್ತಿಲ್ಲ. ಉತ್ತರವನ್ನು ಒತ್ತಿ."),
  spokenOver: say("Spoken answers are finished for today. Come back tomorrow to speak again! For now, tap an answer.", "आज बोलकर जवाब देना पूरा हो गया। बोलने के लिए कल फिर आइए! अभी जवाब दबाकर चुनिए।", "ಇಂದಿನ ಮಾತಿನ ಉತ್ತರಗಳು ಮುಗಿದಿವೆ. ಮಾತನಾಡಲು ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ! ಈಗ ಉತ್ತರವನ್ನು ಒತ್ತಿ."),

  howMade: say("How Sarvam made this book", "Sarvam ने यह किताब कैसे बनाई", "Sarvam ಈ ಪುಸ್ತಕವನ್ನು ಹೇಗೆ ಮಾಡಿತು"),
  saaras: say("listened to the recording and wrote down the words.", "ने रिकॉर्डिंग सुनकर शब्द लिखे।", "ರೆಕಾರ್ಡಿಂಗ್ ಕೇಳಿ ಮಾತುಗಳನ್ನು ಬರೆಯಿತು."),
  saarasSample: say("wrote down the words of a simulated recording, made for this sample.", "ने इस नमूने के लिए बनाई गई नकली रिकॉर्डिंग के शब्द लिखे।", "ಈ ಮಾದರಿಗಾಗಿ ಮಾಡಿದ ಕೃತಕ ರೆಕಾರ್ಡಿಂಗ್‌ನ ಮಾತುಗಳನ್ನು ಬರೆಯಿತು."),
  shaped: say("shaped them into short pages for children and wrote the questions.", "ने उन्हें बच्चों के लिए छोटे पन्नों में ढाला और सवाल लिखे।", "ಅವುಗಳನ್ನು ಮಕ್ಕಳಿಗಾಗಿ ಚಿಕ್ಕ ಪುಟಗಳಾಗಿ ಮಾಡಿ, ಪ್ರಶ್ನೆಗಳನ್ನು ಬರೆಯಿತು."),
  wroteSample: say("retold this folk tale in short pages and wrote the questions.", "ने यह लोककथा छोटे पन्नों में सुनाई और सवाल लिखे।", "ಈ ಜಾನಪದ ಕಥೆಯನ್ನು ಚಿಕ್ಕ ಪುಟಗಳಲ್ಲಿ ಹೇಳಿ, ಪ್ರಶ್ನೆಗಳನ್ನು ಬರೆಯಿತು."),
  compared: say("then compared the book with what was said, event by event.", "ने फिर किताब को सुनाई गई बातों से, एक-एक घटना करके मिलाया।", "ನಂತರ ಪುಸ್ತಕವನ್ನು ಹೇಳಿದ ಮಾತುಗಳೊಂದಿಗೆ, ಒಂದೊಂದು ಘಟನೆಯಾಗಿ ಹೋಲಿಸಿತು."),
  mayura: say("translated it into this language.", "ने इस भाषा में अनुवाद किया।", "ಈ ಭಾಷೆಗೆ ಅನುವಾದಿಸಿತು."),
  bulbul: say("reads every page aloud.", "हर पन्ना पढ़कर सुनाता है।", "ಪ್ರತಿ ಪುಟವನ್ನು ಓದಿ ಹೇಳುತ್ತದೆ."),
  hearsAnswers: say("listens when you say a quiz answer.", "बोलकर दिए गए जवाब सुनता है।", "ನೀವು ಮಾತಿನಲ್ಲಿ ಕೊಡುವ ಉತ್ತರವನ್ನು ಕೇಳುತ್ತದೆ."),

  shareStory: say("Send on WhatsApp", "WhatsApp पर भेजें", "WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ"),
  sendToFamily: say("Send this book to your family on WhatsApp", "यह किताब WhatsApp पर परिवार को भेजें", "ಈ ಪುಸ್ತಕವನ್ನು WhatsApp ನಲ್ಲಿ ಕುಟುಂಬಕ್ಕೆ ಕಳುಹಿಸಿ"),
  anyoneOpens: say("Anyone with the link can open this story.", "जिसके पास लिंक होगा, वह कहानी खोल सकता है।", "ಲಿಂಕ್ ಇರುವ ಯಾರಾದರೂ ಈ ಕಥೆಯನ್ನು ತೆರೆಯಬಹುದು."),
  shareShelf: say("Share my shelf", "मेरी कहानियाँ भेजें", "ನನ್ನ ಕಥೆಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ"),
  ourStories: say("Our family's stories", "हमारे परिवार की कहानियाँ", "ನಮ್ಮ ಕುಟುಂಬದ ಕಥೆಗಳು"),
  keepLinks: say("Keep these links safe. Opening one puts that story back on your shelf.", "ये लिंक संभालकर रखें। लिंक खोलने पर कहानी फिर इस सूची में आ जाती है।", "ಈ ಲಿಂಕ್‌ಗಳನ್ನು ಜೋಪಾನವಾಗಿ ಇಟ್ಟುಕೊಳ್ಳಿ. ತೆರೆದರೆ ಆ ಕಥೆ ಮತ್ತೆ ನಿಮ್ಮ ಶೆಲ್ಫ್‌ಗೆ ಬರುತ್ತದೆ."),
  copyLinks: say("Copy the links", "लिंक कॉपी करें", "ಲಿಂಕ್‌ಗಳನ್ನು ಕಾಪಿ ಮಾಡಿ"),
  copied: say("Links copied.", "लिंक कॉपी हो गए।", "ಲಿಂಕ್‌ಗಳು ಕಾಪಿ ಆಗಿವೆ."),
  copyFailed: say("Copying didn't work. Please copy the links from here.", "कॉपी नहीं हुआ। नीचे से खुद कॉपी करें।", "ಕಾಪಿ ಆಗಲಿಲ್ಲ. ಇಲ್ಲಿಂದ ನೀವೇ ಕಾಪಿ ಮಾಡಿ."),

  yourStars: say("Your stars", "आपके सितारे", "ನಿಮ್ಮ ನಕ್ಷತ್ರಗಳು"),
  pickTomorrow: say("Pick tomorrow's story", "कल कौन-सी कहानी पढ़ेंगे?", "ನಾಳೆಯ ಕಥೆಯನ್ನು ಆರಿಸಿ"),
  picked: say("Great! This one will be waiting tomorrow.", "ठीक है! यह कहानी कल मिलेगी।", "ಸರಿ! ಈ ಕಥೆ ನಾಳೆ ಸಿಗುತ್ತದೆ."),
  pickLost: say("This phone couldn't remember your pick.", "यह फ़ोन आपकी पसंद याद नहीं रख सका।", "ಈ ಫೋನ್ ನಿಮ್ಮ ಆಯ್ಕೆಯನ್ನು ನೆನಪಿಟ್ಟುಕೊಳ್ಳಲಿಲ್ಲ."),

  otherLanguage: say("Read in another language", "दूसरी भाषा में पढ़ें", "ಬೇರೆ ಭಾಷೆಯಲ್ಲಿ ಓದಿ"),
  notYet: say("This story isn't in English yet.", "यह कहानी अभी हिन्दी में नहीं है।", "ಈ ಕಥೆ ಇನ್ನೂ ಕನ್ನಡದಲ್ಲಿಲ್ಲ."),
  translateIt: say("Translate it with Sarvam", "Sarvam से अनुवाद करें", "Sarvam ನಿಂದ ಅನುವಾದಿಸಿ"),
  original: say("Back to the original", "मूल कहानी पर वापस", "ಮೂಲ ಕಥೆಗೆ ಹಿಂತಿರುಗಿ"),
  automatic: say("Automatic translation by Sarvam. It may have mistakes.", "Sarvam का अपने-आप किया गया अनुवाद। इसमें गलतियाँ हो सकती हैं।", "Sarvam ಮಾಡಿದ ಸ್ವಯಂಚಾಲಿತ ಅನುವಾದ. ಇದರಲ್ಲಿ ತಪ್ಪುಗಳಿರಬಹುದು."),
  translating: say("Translating with Sarvam… about a minute", "Sarvam से अनुवाद हो रहा है… लगभग एक मिनट", "Sarvam ಅನುವಾದಿಸುತ್ತಿದೆ… ಸುಮಾರು ಒಂದು ನಿಮಿಷ"),
  checkingTranslation: say("Checking the translation against the story…", "अनुवाद जाँचा जा रहा है…", "ಅನುವಾದವನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದ್ದೇವೆ…"),
  narrating: say("Adding the narration… nearly done", "किताब की आवाज़ बन रही है… बस हो ही गया", "ಧ್ವನಿ ಸೇರಿಸುತ್ತಿದ್ದೇವೆ… ಇನ್ನೇನು ಮುಗಿಯಿತು"),
  translationsOver: say("Today's new translations are finished. Please try again tomorrow.", "आज के नए अनुवाद पूरे हो गए। कल फिर कोशिश करें।", "ಇಂದಿನ ಹೊಸ ಅನುವಾದಗಳು ಮುಗಿದಿವೆ. ನಾಳೆ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
  translationPaused: say("We can't translate right now. Please try again later.", "अभी अनुवाद नहीं हो सकता। थोड़ी देर बाद कोशिश करें।", "ಈಗ ಅನುವಾದಿಸಲು ಆಗುತ್ತಿಲ್ಲ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ."),
  translationFailed: say("The translation didn't work. Check the internet and try again.", "अनुवाद नहीं हो सका। इंटरनेट देखकर दोबारा कोशिश करें।", "ಅನುವಾದ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
} satisfies Record<string, Words>;

export const pageOf = (page: number, pages: number) => say(`Page ${page} of ${pages}`, `पन्ना ${page}, कुल ${pages}`, `ಪುಟ ${page}, ಒಟ್ಟು ${pages}`);
export const unlocksAt = (stars: number) => say(`Picking tomorrow's story unlocks at ${stars} stars.`, `${stars} सितारे होने पर कल की कहानी आप चुनेंगे।`, `${stars} ನಕ್ಷತ್ರಗಳಾದಾಗ ನಾಳೆಯ ಕಥೆಯನ್ನು ನೀವು ಆರಿಸಬಹುದು.`);
/** The word tapped is the name saved with the book. Kannada has one word for both grandmothers and one for both grandfathers. */
export const TELLERS: { name: Words; relation: string }[] = [
  { name: say("Dadi", "दादी", "ಅಜ್ಜಿ"), relation: "Grandmother" },
  { name: say("Dada", "दादा", "ಅಜ್ಜ"), relation: "Grandfather" },
  { name: say("Nani", "नानी", "ಅಜ್ಜಿ"), relation: "Grandmother" },
  { name: say("Nana", "नाना", "ಅಜ್ಜ"), relation: "Grandfather" },
  { name: say("Mother", "माँ", "ಅಮ್ಮ"), relation: "Mother" },
  { name: say("Father", "पापा", "ಅಪ್ಪ"), relation: "Father" },
];
/** A teller's name in each language. Books keep the word that was tapped, in the language it was tapped in. A typed name stays as it is. */
export const tellerName = (saved: string): Words => TELLERS.find(({ name }) => Object.values(name).includes(saved))?.name ?? say(saved, saved, saved);
export const eventsChecked = (saved: string) => {
  const teller = saved.trim() ? tellerName(saved) : say("the family", "परिवार", "ಕುಟುಂಬದವರು");
  return say(`Checked against ${teller["en-IN"]}'s telling, event by event.`, `${teller["hi-IN"]} की सुनाई कहानी से एक-एक घटना मिलाई गई।`, `${teller["kn-IN"]} ಹೇಳಿದ ಕಥೆಯೊಂದಿಗೆ ಒಂದೊಂದು ಘಟನೆಯನ್ನೂ ಹೋಲಿಸಲಾಗಿದೆ.`);
};
export const toldBy = (saved: string) => {
  const teller = tellerName(saved);
  return say(`Told by ${teller["en-IN"]}`, `${teller["hi-IN"]} की कहानी`, `${teller["kn-IN"]} ಹೇಳಿದ ಕಥೆ`);
};
