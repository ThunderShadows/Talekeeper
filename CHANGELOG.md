# Changelog

## 29 Dec 2026
- **Added:** six new sample books with a picture on every page (#248).
- **Added:** four folk tales told in Tamil, Telugu, Bengali and Marathi (#248).
- **Added:** quiet music on the home screens, off by default. It never plays over a story or a recording (#37).
- **Changed:** softer everyday movement, and "One moment…" while slow sound loads. Samples now say "Sample story" (#37).
- **Added:** the app's own words in all 23 languages, written by Sarvam 105B. Parents also see the consent text in English under these translations (#255, #259, #260).
- **Added:** the reader can show a different picture on each page. The first five sample books still use their covers (#257).
- **Changed:** Home says "Read in another language", because it is no longer only 11 (#236).

## 28 Dec 2026
- **Added:** pages turn with a finger, and a tapped word shows larger (#245).
- **Added:** a live voice ribbon and storytelling prompts while recording, and a three-step guide while the book is made (#246).
- **Added:** Pihu the paper bird on Today, and a flame that grows with the reading streak. The welcome is shorter (#244).
- **Added:** the tab mark slides, screens come in from their side, and parents can choose fewer animations (#243).
- **Added:** fonts for every script, and a right-to-left layout for Urdu and Kashmiri (#236).
- **Added:** a language picker that shows each language in its own script, can be searched, and suggests the phone's own languages (#236).
- **Changed:** Saaras v4 hears spoken quiz answers, in any of the 23 languages. Dictate is the backup (#236).
- **Added:** any story can be read in 23 languages, up from 11. Sarvam Translate does the 12 that Mayura doesn't know. Where Bulbul has no voice yet, the reader says "Listening coming soon" (#236).
- **Added:** stars from the story check fly to a counter, all-right answers get a small burst of confetti, and the star picker is a gift that unwraps at 6 stars. Scoring is the same (#247).
- **Added:** a book made to a parent's choices says "Checked against Dadi's telling, event by event" once Sarvam 105B has compared the two (#200).
- **Changed:** a phone can now make 10 new stories a day, and everyone together can give 400 spoken answers. The total stays at 30 new stories a day. Every limit says to come back tomorrow, even if it's reached while someone is recording (#233).
- **Added:** "What you can do here" on Home, and the WhatsApp logo on WhatsApp buttons (#231).
- **Added:** parents can sign in with Google to keep a child's reading. The parents page shows everything saved, and deletes it straight away. Story choices now stay on the phone (#228).
- **Added:** the same header and four tabs on every main screen: Today, Shelf, Tell a story and Parents. Back returns to where a book was opened (#196, #222).
- **Added:** the app asks before leaving a recording or book that isn't saved (#196).
- **Added:** "Next story" after the story check, ways on from empty shelves, and a proper page for a wrong link (#197).
- **Changed:** a shared story uses the title and language being read. WhatsApp previews can show its cover (#193).
- **Added:** ask a grandparent for a story on WhatsApp. The link opens a simple recorder, with no sign-in (#198).
- **Added:** "How Sarvam made this book" lists the Sarvam models each book used (#200).
- **Added:** the sentence being read aloud is highlighted (#201).
- **Added:** gentle page turns and stars, for phones that allow motion, and a line on Home about TaleKeeper (#203).
- **Fixed:** the teller's name follows the chosen language, and Back to Shelf keeps the chosen filter (#224).

## 27 Dec 2026
- **Changed:** one language choice for the whole app: English, Hindi or Kannada. Home, the reader, story check, recorder and parents page show only that language (#190, #191, #192).
- **Added:** a book opens in the chosen language if that version is already saved (#194).
- **Added:** a parents page that works without signing in, a way into setup, and a first-visit card on Home (#195).
- **Changed:** the privacy page explains the optional parent sign-in (#185).
- **Added:** stars for the story check, 2 for a right answer and 1 for trying. At 6 stars, a child picks tomorrow's story (#166).
- **Changed:** two questions after each story instead of three (#165).
- **Added:** a cover picture for every book, credited in the reader (#132).
- **Changed:** an illustrated home, with a library, bookmarks and a marigold for each day of reading. **Listen** and **Quick quiz** open straight from today's story (#175).
- **Added:** a plain privacy page at `/privacy`, linked from home (#169).
- **Privacy:** the public daily counter no longer lists the ids of family books, and the old files are deleted (#171).

## 26 Dec 2026
- **Fixed:** the Listen button resets on every page turn, so it never says Pause in silence (#122).
- **Changed:** clearer home, reader and record screens in Hindi and English. Today's story appears once (#122).
- **Added:** share one story on WhatsApp, and see who told it in the reader (#124).
- **Added:** children can say their quiz answers, heard by Dictate (#76). Checked on the live link.
- **Changed:** the English and Kannada sample texts are final (#131, #93).
- **Added:** read any story in 10 other languages, translated with Mayura and checked by Sarvam 105B (#42, #139). All 50 sample translations are ready (#141).
- **Changed:** a new design for the home, reader and recording screens, with menus in English, Hindi and Kannada (#154).
- **Added, hidden for now:** a few questions about what a child likes, and books made to match (#146, #150). It isn't linked from the home screen yet.
- **Added:** a child can pick tomorrow's story, and favourite kinds come first (#159).
- **Fixed:** a book opened straight after saving no longer shows a blank page (#157).
- **Fixed:** daily counts no longer fail when a server saves several close together (#142).
- **Fixed:** a book that comes back in the wrong language is tried once more (#153).
- **Fixed:** quiz answers no longer end with mixed full stops (#161).

## 25 Dec 2026
- **Added:** app skeleton, story contract and checker, one sample story, team rules, budgets, decision log and issue tracker.
- **Fixed:** a step no longer fails to start because an old "not found" hides what the last step just saved (#105).
- **Added:** record or upload a story by voice at `/record` (#4).
- **Fixed:** opening the audio picker cancels a pending recording attempt so a late microphone response cannot replace the chosen file (#113).
- **Added:** open a sample book from the recording screen without using the microphone or uploading a file (#35).
- **Added:** recordings are written down with `saaras:v4`, using the Batch API for longer stories (#5).
- **Added:** transcripts become a storybook with a quiz, written by `sarvam-105b` (#6).
- **Added:** a daily limit of 30 new stories, and 5 per device (#53).
- **Added:** saved drafts can now be narrated page by page with Bulbul. Retrying skips saved MP3s (#7).
- **Added:** a page-by-page reading screen with narration (#8).
- **Fixed:** Listen works again after a page's sound fails to load, for example when the internet drops (#127).
- **Added:** recording, storybook and narration are one flow. The teller listens to the book, says who told it, then saves or discards it (#10).
- **Fixed:** the app now works with Vercel's newer Blob sign-in, so the live site can save stories (#80).
- **Privacy:** recordings and unsaved books are deleted after about a day, when someone next uploads a story. A book can be saved for 24 hours (#95).
- **Improved:** each failure now has its own simple message, including no internet and slow replies. A busy reply from Sarvam is tried again once, after the wait Sarvam asks for (#14).
- **Added:** two Hindi sample books, "नीला सियार" and "जामुन का पेड़", and one in English, "The Kind Elephants and the Little Mice". All were made by putting simulated recordings through the app's real flow (#24).
- **Added:** a family story shelf on the home screen, with who told each story and its language. It is private to each phone (#19).
- **Added:** children can say their quiz answers, heard by Sarvam Dictate. An unclear answer is asked again, never marked wrong (#13).
- **Fixed:** the browser skips clips it detects as silent, because Sarvam Dictate hears silence as "हाँ" (yes) (#91).
- **Added:** "Share my shelf" copies the story links or sends them on WhatsApp, and an empty shelf shows the sample stories (#72).
- **Added:** the home screen shows the reading streak, the stories finished and the quiz answers right (#20).
- **Tested:** six simulated reading days, including a missed day. The streak, best scores and story choice all worked (#32).
- **Privacy:** a recording is deleted as soon as its words are written down, checked on the live site (#95).
- **Changed:** Vercel builds only `main`, and a free GitHub Actions job checks every PR (#119).
- **Live:** https://talekeeper-theta.vercel.app works end to end, tagged `demo-safe-v1` (#8, #80).
- **Tested:** the first story recorded on a real phone, in Kannada, worked from start to finish on the live site (#8).
- **Blocked:** nothing. iPhones are not confirmed yet.
