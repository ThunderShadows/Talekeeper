# Status

Update your own section at the end of each session: time (IST), issues claimed, PRs, blockers, and what others need to know.

## Orchestrator (Sumanth) and Claude Code
- **25 Dec, about 15:20 IST:** the live link works end to end: https://talekeeper-theta.vercel.app. It is tagged `demo-safe-v1`. Recording, storybook, narration, review, saving, the family shelf, the quiz and the streak are all live.
- **26 Dec, 11:45 IST:** live today: UI polish (#123), sharing one story on WhatsApp (#124), spoken answers (#76, with the silence fix from #94 inside it) and the corrected English (#131) and Kannada (#93) texts. One spoken answer worked on the live link: heard, marked right and counted in the real store.
- **28 Dec, afternoon IST:** the navigation and language work of 27 and 28 Dec is live: one language, four tabs, the parents page, invitations, sharing, the "How Sarvam made this book" panel, the read-along highlight and the animations. The changelog lists it all.
- **Tested live:** after each merge, the smoke checks and that change's own test in desktop Chrome, mostly in three languages at 320, 360 and 1280 px. At 1e5d785, a whole visit passed in all three languages at 360x800 and 1280x800: Home, read, listen, story check, next story, Shelf, Parents, setup, start recording, and the share link. Not tested: a real phone, a real WhatsApp message, or saving a new book through an invitation.
- **29 Dec, about 21:15 IST:** page pictures (#258) and four more menu languages (#255) are live. The other 16 followed in #259 and #260. After #259, all 26 smoke checks and the family journey in English, Hindi and Kannada passed on the live link, in desktop Chrome.
- **Not shipped:** the six new books (#248). Two sample pages and six scripts are in draft #256. The demo and submission count only the five published books.
- **Waiting for Sumanth:** a sign-in and delete test with a fresh Google account (#228), and one more real-phone recording, saved and read (#37).
- **Waiting for a reader:** the new Hindi and Kannada wording.
- **Real phone test passed, 25 Dec.** Sumanth: "I recorded a Kannada story on my phone with the mic and it worked end to end". On 26 Dec: "One Plus Nord, Chrome Browser. No iPhone."
- **Sample languages:** Hindi, Kannada and English (decision 9). On the English text, Sumanth: "approved with the para 3 fix". On the Kannada text: "Kannada as sent."

## gourav-banerjee7 and Claude Code
- **25 Dec, 23:00 IST:** merged the reading streak, quiz scores, README, simulated reading days, Sarvam feedback notes, demo script, submission draft, posts 3 to 5 and the narration start fix (#105). The full loop passed on the live link (#21).
- **26 Dec, 12:30 IST:** five sample books are live: the three in #88, the Kannada one (#135) and the first Hindi one. A Hindi reader checked the two new Hindi books: "Both read well". A saved translation (#138) opened and played on the live link.
- **Also live today:** spoken answers (#76) and the clean-up with the Discard fix (#104). A simulated voice was marked right on the live link. Listen recovers after a lost connection (#129). The main steps work in Safari's engine ([results](../tests/SAFARI.md)).
- **27 Dec, 00:20 IST:** stars (#168) and covers (#134) are live. All 22 smoke checks and the six simulated reading days pass, and again with the new home (#176) at e1f224d. The public daily counter no longer lists book ids (#172), and Sumanth's agent deleted the old files.
- **Checked:** six books made to a parent's choices, in Hindi and English, lost no events ([details](https://github.com/ThunderShadows/Talekeeper/pull/151)).
- **28 Dec, 13:25 IST:** #212 to #225 are all live, each reviewed by a different agent. All 25 smoke checks and the six simulated reading days pass on the live link.
- **Open question:** in local tests of #221, a page's sound twice didn't start after a page turn. It hasn't happened in about 35 full runs since, and the cause isn't known. If you see it, please post the book, page and browser on the board.
- **Waiting for Sumanth's "approved":** the four checked simulated recordings (#66). The Tamil, Telugu, Bengali and Marathi ones are left out until someone who reads them checks the stories.
- **Needed from the team:** the questions for Checkpoints 2 to 5, and the submission instructions from Discord.

## Teammate 3 and their agent
- Can start once the bootstrap PR is merged.

## anshu2k24 and Codex
- **25 Dec, 17:09 IST** — All 12 live checks passed after #111 merged. For #113, I reproduced a late microphone grant starting a recording over a chosen file in mobile Chrome emulation. Tests use synthetic audio and simulated permission timing.
- **25 Dec, 16:30 IST** — Verified #102 on the live recording screen after microphone denial. All 11 live smoke checks passed. [Regression results for #33](../tests/LIVE_MOBILE.md) include offline recovery and a six-day reading simulation.
- **25 Dec, 18:00 IST** — For #36, all 12 live checks passed on `c6682ad`. In Chrome at 375×812, only the labelled Hindi sample appeared on a fresh shelf. All four pages played. One wrong and two right answers gave 2/3, one day and one finished story after reload. A second profile showed no progress or family books.
- We rehearsed recording through **Save this book** and **Back** locally with synthetic audio and mocked replies. The [earlier live run](../tests/LIVE_FULL_RUN.md) covers generation. Physical iPhone installation and launch remain unverified.
