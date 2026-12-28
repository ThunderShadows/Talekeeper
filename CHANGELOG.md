# Changelog

## 28 Dec 2026
- **Changed:** one header and four tabs on every screen: Today, Shelf, Tell a story and Parents (#212).
- **Added:** the app asks before you leave a story that isn't saved yet (#213).
- **Changed:** after the story check, **Next story** comes first, then the shelf (#214). A missing page leads back to today's story (#215).
- **Added:** a shared link opens the language you were reading (#216).
- **Added:** ask a grandparent for a story on WhatsApp. The link opens a simple recorder in the chosen language (#217).
- **Added:** "How Sarvam made this book" lists the models each book used (#218). The "Story stays true" badge is hidden until its words are chosen.
- **Added:** the sentence being read aloud is highlighted. The timing is an estimate (#219).
- **Added:** gentle page turns and stars, which respect a phone's reduced motion setting (#220).
- **Tested:** the simulated reading days also check that each main screen shows one language only (#221).
- **Changed:** the shelf remembers Family or Bookmarks when you come back from a book (#223, #225).
- **Fixed:** older family books show who told them in the chosen language (#225).

## 27 Dec 2026
- **Changed:** one language choice, English, Hindi or Kannada, for every screen (#204, #206, #207, #208).
- **Changed:** a book opens in the chosen language if that version is already made (#209).
- **Added:** links sent on WhatsApp come with a title, a line of text and a cover (#205).
- **Added:** a page for parents that works without signing in (#182, #210). Google sign-in is optional and still being tested (#177).
- **Added:** each book saves whether Sarvam 105B finished checking its events (#211).
- **Changed:** an illustrated reader and recording screen (#181, #189).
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
