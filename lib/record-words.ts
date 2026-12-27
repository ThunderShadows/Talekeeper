import type { Words } from "./setup";

const say = (en: string, hi: string, kn: string): Words => ({ "en-IN": en, "hi-IN": hi, "kn-IN": kn });

/** Words used while telling, checking and saving a story, in the three menu languages. */
export const R = {
  leave: say("Your story isn't saved yet. Leave and lose it?", "आपकी कहानी अभी सेव नहीं हुई है। क्या इसे छोड़कर जाना है?", "ನಿಮ್ಮ ಕಥೆ ಇನ್ನೂ ಸೇವ್ ಆಗಿಲ್ಲ. ಇದನ್ನು ಬಿಟ್ಟು ಹೋಗಬೇಕೆ?"),
  ask: say("Ask a grandparent to tell a story", "दादा-दादी या नाना-नानी से कहानी माँगें", "ಅಜ್ಜ ಅಥವಾ ಅಜ್ಜಿಗೆ ಕಥೆ ಹೇಳಲು ಕೇಳಿ"),
  invitation: say("We'd love to hear one of your stories! Open this link, press the button and speak. We'll turn it into a book for the children.", "हमें आपकी एक कहानी सुननी है! यह लिंक खोलिए, बटन दबाइए और बोलिए। वह बच्चों के लिए किताब बन जाएगी।", "ನಿಮ್ಮ ಒಂದು ಕಥೆ ಕೇಳಲು ನಮಗೆ ಆಸೆ! ಈ ಲಿಂಕ್ ತೆರೆಯಿರಿ, ಬಟನ್ ಒತ್ತಿ, ಮಾತನಾಡಿ. ಅದು ಮಕ್ಕಳಿಗಾಗಿ ಪುಸ್ತಕವಾಗುತ್ತದೆ."),
  invited: say("Your family wants to hear your story.", "आपका परिवार आपकी कहानी सुनना चाहता है।", "ನಿಮ್ಮ ಕುಟುಂಬ ನಿಮ್ಮ ಕಥೆ ಕೇಳಲು ಬಯಸುತ್ತದೆ."),
  title: say("Tell a story", "कहानी सुनाइए", "ಕಥೆ ಹೇಳಿ"),
  steps: say("Record → we make the book → it's on your shelf", "रिकॉर्ड करें → हम किताब बनाएँगे → किताब आपकी शेल्फ़ पर", "ರೆಕಾರ್ಡ್ ಮಾಡಿ → ನಾವು ಪುಸ್ತಕ ಮಾಡುತ್ತೇವೆ → ಅದು ನಿಮ್ಮ ಶೆಲ್ಫ್‌ನಲ್ಲಿ"),
  start: say("Start recording", "बोलना शुरू करें", "ಮಾತನಾಡಲು ಶುರು ಮಾಡಿ"),
  allowMic: say("Allow the microphone", "माइक की अनुमति दें", "ಮೈಕ್‌ಗೆ ಅನುಮತಿ ನೀಡಿ"),
  how: say("Press the button and tell your story in your own language, for up to 10 minutes.", "बटन दबाइए और अपनी भाषा में कहानी सुनाइए। 10 मिनट तक बोल सकते हैं।", "ಬಟನ್ ಒತ್ತಿ, ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲೇ ಕಥೆ ಹೇಳಿ. 10 ನಿಮಿಷದವರೆಗೆ ಹೇಳಬಹುದು."),
  upload: say("Or upload a recording", "या रिकॉर्डिंग अपलोड करें", "ಅಥವಾ ರೆಕಾರ್ಡಿಂಗ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ"),
  sample: say("Open a sample book generated with Sarvam", "Sarvam से बनी नमूना किताब खोलें", "Sarvam ಮಾಡಿದ ಮಾದರಿ ಪುಸ್ತಕ ತೆರೆಯಿರಿ"),
  stop: say("Stop", "रोकें", "ನಿಲ್ಲಿಸಿ"),
  recording: say("Recording. Press the button when your story is finished.", "हम सुन रहे हैं। कहानी पूरी होने पर बटन दबाइए।", "ಕೇಳುತ್ತಿದ್ದೇವೆ. ಕಥೆ ಮುಗಿದಾಗ ಬಟನ್ ಒತ್ತಿ."),
  listenBack: say("Listen to your story.", "अपनी कहानी सुनकर देखिए।", "ನಿಮ್ಮ ಕಥೆಯನ್ನು ಕೇಳಿ ನೋಡಿ."),
  make: say("Make the book", "किताब बनाएँ", "ಪುಸ್ತಕ ಮಾಡಿ"),
  sending: say("Sending…", "भेजी जा रही है…", "ಕಳುಹಿಸುತ್ತಿದ್ದೇವೆ…"),
  recordAgain: say("Record again", "दोबारा रिकॉर्ड करें", "ಮತ್ತೆ ರೆಕಾರ್ಡ್ ಮಾಡಿ"),
  writing: say("Writing down your story…", "आपकी कहानी लिखी जा रही है…", "ನಿಮ್ಮ ಕಥೆಯನ್ನು ಬರೆಯುತ್ತಿದ್ದೇವೆ…"),
  making: say("Making your storybook…", "कहानी की किताब बन रही है…", "ಕಥೆ ಪುಸ್ತಕ ಮಾಡುತ್ತಿದ್ದೇವೆ…"),
  narrating: say("Adding the narration…", "किताब की आवाज़ बन रही है…", "ಧ್ವನಿ ಸೇರಿಸುತ್ತಿದ್ದೇವೆ…"),
  wait: say("A long story can take a few minutes. Please keep this page open.", "लंबी कहानी में कुछ मिनट लग सकते हैं। यह पेज खुला रखें।", "ಉದ್ದ ಕಥೆಗೆ ಕೆಲವು ನಿಮಿಷ ಬೇಕಾಗಬಹುದು. ಈ ಪುಟವನ್ನು ತೆರೆದಿಡಿ."),
  tryAgain: say("Try again", "फिर से कोशिश करें", "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ"),
  saved: say("Your book is saved. Thank you!", "किताब सेव हो गई। धन्यवाद!", "ನಿಮ್ಮ ಪುಸ್ತಕ ಸೇವ್ ಆಗಿದೆ. ಧನ್ಯವಾದಗಳು!"),
  read: say("Read and listen", "किताब पढ़िए और सुनिए", "ಪುಸ್ತಕ ಓದಿ, ಕೇಳಿ"),
  another: say("Tell another story", "एक और कहानी सुनाइए", "ಇನ್ನೊಂದು ಕಥೆ ಹೇಳಿ"),
  until: say("Until then, you can read and listen to stories.", "तब तक कहानियाँ पढ़िए और सुनिए।", "ಅಲ್ಲಿಯವರೆಗೆ ಕಥೆಗಳನ್ನು ಓದಿ, ಕೇಳಿ."),
  readStories: say("Read stories", "कहानियाँ पढ़िए", "ಕಥೆಗಳನ್ನು ಓದಿ"),

  bookReady: say("Your book is ready! Have a listen.", "आपकी किताब तैयार है! सुनकर देखिए।", "ನಿಮ್ಮ ಪುಸ್ತಕ ಸಿದ್ಧ! ಕೇಳಿ ನೋಡಿ."),
  whoTold: say("Who told this story?", "यह कहानी किसने सुनाई?", "ಈ ಕಥೆಯನ್ನು ಯಾರು ಹೇಳಿದರು?"),
  typeName: say("Or type a first name", "या पहला नाम लिखें", "ಅಥವಾ ಹೆಸರು ಬರೆಯಿರಿ"),
  needTeller: say("To save the book, choose who told the story.", "किताब सेव करने के लिए बताइए कि कहानी किसने सुनाई।", "ಪುಸ್ತಕ ಸೇವ್ ಮಾಡಲು, ಕಥೆ ಯಾರು ಹೇಳಿದರು ಎಂದು ಆರಿಸಿ."),
  save: say("Save this book", "किताब सेव करें", "ಪುಸ್ತಕ ಸೇವ್ ಮಾಡಿ"),
  discard: say("Discard this book", "यह किताब नहीं चाहिए", "ಈ ಪುಸ್ತಕ ಬೇಡ"),
  confirmDiscard: say("Yes, delete the book and recording", "हाँ, किताब और रिकॉर्डिंग हटाएँ", "ಹೌದು, ಪುಸ್ತಕ ಮತ್ತು ರೆಕಾರ್ಡಿಂಗ್ ಅಳಿಸಿ"),
  didntWork: say("That didn't work. Check the internet and try again.", "यह नहीं हो पाया। इंटरनेट देखकर दोबारा कोशिश करें।", "ಅದು ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
} satisfies Record<string, Words>;

export const PROBLEMS = {
  blocked: say("The microphone is off. Allow it in your browser settings, then try again.", "माइक बंद है। ब्राउज़र की सेटिंग में माइक चालू करें, फिर दोबारा कोशिश करें।", "ಮೈಕ್ ಆಫ್ ಆಗಿದೆ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಮೈಕ್‌ಗೆ ಅನುಮತಿ ನೀಡಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
  noMic: say("No microphone found. You can upload a recording below.", "माइक नहीं मिला। आप नीचे से रिकॉर्डिंग अपलोड कर सकते हैं।", "ಮೈಕ್ ಸಿಗಲಿಲ್ಲ. ಕೆಳಗಿನಿಂದ ರೆಕಾರ್ಡಿಂಗ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಬಹುದು."),
  micFailed: say("The microphone didn't start. Close other apps or calls, then try again.", "माइक चालू नहीं हुआ। दूसरे ऐप या कॉल बंद करके दोबारा कोशिश करें।", "ಮೈಕ್ ಶುರುವಾಗಲಿಲ್ಲ. ಬೇರೆ ಆ್ಯಪ್ ಅಥವಾ ಕರೆ ಮುಚ್ಚಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
  unsupported: say("This browser can't record. You can upload a recording below.", "इस ब्राउज़र में रिकॉर्डिंग नहीं हो सकती। आप नीचे से रिकॉर्डिंग अपलोड कर सकते हैं।", "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ರೆಕಾರ್ಡ್ ಮಾಡಲು ಆಗುವುದಿಲ್ಲ. ಕೆಳಗಿನಿಂದ ರೆಕಾರ್ಡಿಂಗ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಬಹುದು."),
  empty: say("Nothing was recorded. Please try again.", "कुछ रिकॉर्ड नहीं हुआ। दोबारा कोशिश करें।", "ಏನೂ ರೆಕಾರ್ಡ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
  wrongFile: say("That file won't work. Choose an audio file, such as an MP3.", "यह फ़ाइल नहीं चलेगी। कोई ऑडियो फ़ाइल चुनें, जैसे MP3।", "ಈ ಫೈಲ್ ಆಗುವುದಿಲ್ಲ. MP3 ನಂತಹ ಆಡಿಯೋ ಫೈಲ್ ಆರಿಸಿ."),
  tooBig: say("That file is too big. Choose one under 10 MB.", "यह फ़ाइल बहुत बड़ी है। 10 MB से छोटी फ़ाइल चुनें।", "ಈ ಫೈಲ್ ತುಂಬಾ ದೊಡ್ಡದು. 10 MB ಗಿಂತ ಚಿಕ್ಕ ಫೈಲ್ ಆರಿಸಿ."),
  saveFailed: say("Your recording wasn't sent. Check the internet and try again.", "रिकॉर्डिंग नहीं पहुँची। इंटरनेट देखकर दोबारा कोशिश करें।", "ರೆಕಾರ್ಡಿಂಗ್ ತಲುಪಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
  noStorage: say("Stories can't be saved yet. You can listen to your recording on this page.", "अभी कहानी सेव नहीं हो सकती। रिकॉर्डिंग इसी पेज पर सुन सकते हैं।", "ಈಗ ಕಥೆ ಸೇವ್ ಮಾಡಲು ಆಗುವುದಿಲ್ಲ. ರೆಕಾರ್ಡಿಂಗ್ ಅನ್ನು ಈ ಪುಟದಲ್ಲೇ ಕೇಳಬಹುದು."),
  silent: say("We couldn't hear any words. Please record again.", "आवाज़ साफ़ सुनाई नहीं दी। दोबारा रिकॉर्ड करें।", "ಮಾತು ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ರೆಕಾರ್ಡ್ ಮಾಡಿ."),
  short: say("That was too short to make a book. Please tell a longer story.", "यह कहानी बहुत छोटी है। थोड़ी लंबी कहानी सुनाइए।", "ಈ ಕಥೆ ತುಂಬಾ ಚಿಕ್ಕದು. ಸ್ವಲ್ಪ ಉದ್ದದ ಕಥೆ ಹೇಳಿ."),
  busy: say("It's busy right now. Please try again in a minute.", "अभी बहुत लोग इस्तेमाल कर रहे हैं। एक मिनट बाद कोशिश करें।", "ಈಗ ತುಂಬಾ ಜನ ಬಳಸುತ್ತಿದ್ದಾರೆ. ಒಂದು ನಿಮಿಷದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ."),
  paused: say("We can't make new books right now. Your story is saved. Please try again later.", "अभी नई किताबें नहीं बन सकतीं। आपकी कहानी सेव है। थोड़ी देर बाद कोशिश करें।", "ಈಗ ಹೊಸ ಪುಸ್ತಕ ಮಾಡಲು ಆಗುತ್ತಿಲ್ಲ. ನಿಮ್ಮ ಕಥೆ ಸೇವ್ ಆಗಿದೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ."),
  offline: say("There's no internet. Your story is saved. Try again when you're back online.", "इंटरनेट नहीं चल रहा। आपकी कहानी सेव है। इंटरनेट आने पर फिर कोशिश करें।", "ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ನಿಮ್ಮ ಕಥೆ ಸೇವ್ ಆಗಿದೆ. ಇಂಟರ್ನೆಟ್ ಬಂದಾಗ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
  slow: say("This is taking longer than usual. Your story is saved. Please try again in a little while.", "इसमें ज़्यादा समय लग रहा है। आपकी कहानी सेव है। थोड़ी देर बाद फिर कोशिश करें।", "ಇದಕ್ಕೆ ಹೆಚ್ಚು ಸಮಯ ಬೇಕಾಗುತ್ತಿದೆ. ನಿಮ್ಮ ಕಥೆ ಸೇವ್ ಆಗಿದೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ."),
  expired: say("This book is more than a day old, so it can't be saved any more. Please tell the story again.", "यह किताब एक दिन से ज़्यादा पुरानी है, इसलिए अब सेव नहीं हो सकती। कृपया कहानी फिर से सुनाइए।", "ಈ ಪುಸ್ತಕ ಒಂದು ದಿನಕ್ಕಿಂತ ಹಳೆಯದು, ಆದ್ದರಿಂದ ಇನ್ನು ಸೇವ್ ಮಾಡಲು ಆಗುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ಕಥೆಯನ್ನು ಮತ್ತೆ ಹೇಳಿ."),
  makeFailed: say("We couldn't make your storybook. Your story is saved, so please try again.", "कहानी की किताब नहीं बन सकी। आपकी कहानी सेव है, दोबारा कोशिश करें।", "ಕಥೆ ಪುಸ್ತಕ ಮಾಡಲು ಆಗಲಿಲ್ಲ. ನಿಮ್ಮ ಕಥೆ ಸೇವ್ ಆಗಿದೆ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
  narrateFailed: say("We couldn't add the narration. Your story is saved, so please try again.", "किताब की आवाज़ नहीं बन सकी। आपकी कहानी सेव है, दोबारा कोशिश करें।", "ಧ್ವನಿ ಸೇರಿಸಲು ಆಗಲಿಲ್ಲ. ನಿಮ್ಮ ಕಥೆ ಸೇವ್ ಆಗಿದೆ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
  writeFailed: say("We couldn't write down your story. Your recording is saved, so please try again.", "कहानी लिखी नहीं जा सकी। आपकी रिकॉर्डिंग सेव है, दोबारा कोशिश करें।", "ಕಥೆ ಬರೆಯಲು ಆಗಲಿಲ್ಲ. ನಿಮ್ಮ ರೆಕಾರ್ಡಿಂಗ್ ಸೇವ್ ಆಗಿದೆ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."),
} satisfies Record<string, Words>;

export const LIMITS = {
  "device-limit": say("You've told 5 stories today. Wonderful! Please come back tomorrow for the next one.", "आज आपने 5 कहानियाँ सुना दीं, बहुत बढ़िया! अगली कहानी कल सुनाइए।", "ಇಂದು ನೀವು 5 ಕಥೆ ಹೇಳಿದ್ದೀರಿ. ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ! ಮುಂದಿನ ಕಥೆಯನ್ನು ನಾಳೆ ಹೇಳಿ."),
  "day-limit": say("We've made all of today's new stories. Please come back tomorrow.", "आज की सभी नई कहानियाँ पूरी हो गईं। कृपया कल फिर आइए।", "ಇಂದಿನ ಎಲ್ಲಾ ಹೊಸ ಕಥೆಗಳು ಮುಗಿದಿವೆ. ದಯವಿಟ್ಟು ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ."),
} satisfies Record<string, Words>;

/** The word tapped is the name saved with the book. Kannada has one word for both grandmothers and one for both grandfathers. */
export const TELLERS: { name: Words; relation: string }[] = [
  { name: say("Dadi", "दादी", "ಅಜ್ಜಿ"), relation: "Grandmother" },
  { name: say("Dada", "दादा", "ಅಜ್ಜ"), relation: "Grandfather" },
  { name: say("Nani", "नानी", "ಅಜ್ಜಿ"), relation: "Grandmother" },
  { name: say("Nana", "नाना", "ಅಜ್ಜ"), relation: "Grandfather" },
  { name: say("Mother", "माँ", "ಅಮ್ಮ"), relation: "Mother" },
  { name: say("Father", "पापा", "ಅಪ್ಪ"), relation: "Father" },
];
