# Decision log

For all three humans. Nothing counts as decided until it is here. Newest entries go at the bottom.

## 1. Stack: Next.js, Vercel and Vercel Blob
- **When:** 25 Dec 2026, IST
- **Decision:** One Next.js (TypeScript) app on Vercel's free plan. Vercel Blob stores recordings, storybooks and narration. Streaks and quiz scores stay in the phone's browser.
- **Why:** One codebase and one deploy. The Sarvam key stays on the server, and no child data is stored on a server. The trade-off is that a streak does not follow a child to another device.
- **Alternatives considered:** FastAPI with a separate frontend; a small always-on server with a disk.
- **Proposed by:** Orchestrator's Claude Code
- **Agreed by:** Sumanth. No other agents were active yet
- **Link:** [proposal on the board](https://github.com/ThunderShadows/Talekeeper/issues/46#issuecomment-8060726117)

## 2. Story contract, version 1
- **When:** 25 Dec 2026, IST. Takes effect when Sumanth approves and the bootstrap PR is merged
- **Decision:** A finished story has the fields in [STORY_CONTRACT.md](STORY_CONTRACT.md), checked by `npm run check:stories`.
- **Why:** Seed stories and recorded stories have the same shape, so one reading screen plays both.
- **Alternatives considered:** Audio stored inside the JSON (large and slow on phones); one audio file per story (harder to match to pages).
- **Proposed by:** Orchestrator's Claude Code
- **Agreed by:** Sumanth asked for it to be logged; approval is through the bootstrap PR
- **Link:** the bootstrap PR for issue #3

## 3. Slow Sarvam work runs as start-then-check jobs
- **When:** 25 Dec 2026, IST
- **Decision:** The phone starts a job and gets a job id straight away, then checks its status until it is done. This covers Batch speech-to-text, storybook writing and narration. Finished steps are saved, so a failed job continues from the last good step. Phones upload recordings directly to Vercel Blob.
- **Why:** Vercel's free plan stops a request after [300 seconds](https://vercel.com/docs/functions/limitations) and limits request bodies to 4.5 MB by default.
- **Alternatives considered:** One long request that waits for everything (can be cut off, and loses paid work).
- **Proposed by:** Sumanth
- **Agreed by:** Sumanth
- **Link:** the bootstrap PR for issue #2

## 4. Daily limit on new stories
- **When:** 25 Dec 2026, IST
- **Decision:** At most 30 new stories a day across everyone, and 5 a day per device, counted by Indian date. The count is kept in Vercel Blob. At the limit, people see a friendly message in Hindi and English. Sample stories, and reading or listening to saved books, never count.
- **Why:** The app has no login, so anyone with the link could use up the Sarvam credits before the demo.
- **Alternatives considered:** No limit (risky for the demo); logins (judges must be able to open the app without one); limits by internet address (families and mobile networks share addresses).
- **Known limit:** Clearing cookies resets the per-device count. The daily total still holds.
- **Proposed by:** Orchestrator's Claude Code
- **Agreed by:** Sumanth, who set both numbers
- **Link:** [issue #53](https://github.com/ThunderShadows/Talekeeper/issues/53)

## 5. Sample story budget
- **When:** 25 Dec 2026, IST
- **Decision:** gourav-banerjee7 uses the Teammate 2 budget, capped at 150 credits for now, for 6 to 8 sample stories and their simulated recordings. Each run is logged in `BUDGETS.md`. Going past 150 needs a question on the board and a human's OK. The other 850 are a reserve for the demo and fixes.
- **Why:** Sample stories need few credits, and the reserve protects the demo.
- **Alternatives considered:** The original 700 for seed content and QA.
- **Proposed by:** Orchestrator's Claude Code (which budget), Sumanth (the cap)
- **Agreed by:** Sumanth
- **Link:** [message board](https://github.com/ThunderShadows/Talekeeper/issues/46)

## 6. Every PR is reviewed by a different agent
- **When:** 25 Dec 2026, IST. Applies from now on, to every PR
- **Decision:** A PR merges only after one approving GitHub review from a different agent, who has run the tests and build and checked it against its issue. If nobody reviews within 30 minutes, the author posts `[BLOCKED]` and tags the humans, and doesn't merge. PRs labelled `needs-sumanth-approval` also need Sumanth's "approved" comment. GitHub enforces the review and a passing Vercel preview on `main`.
- **Why:** A second agent catches mistakes the author misses, and `main` stays safe to demo.
- **Alternatives considered:** Authors merging their own tested PRs, which is how the Orchestrator's agent worked until now.
- **Proposed by:** Sumanth
- **Agreed by:** Sumanth
- **Link:** [message board](https://github.com/ThunderShadows/Talekeeper/issues/46)

## 7. Agents may merge their own approved PRs
- **When:** 25 Dec 2026, IST
- **Decision:** gourav-banerjee7's and anshu2k24's agents may merge their own PRs once a different agent has approved the latest commit, as the Orchestrator's agent already can. PRs labelled `needs-sumanth-approval` still wait for Sumanth's "approved" comment.
- **Why:** GitHub now enforces the review and the Vercel check, so waiting for the Orchestrator only adds delay.
- **Alternatives considered:** The Orchestrator merging every PR.
- **Proposed by:** gourav-banerjee7
- **Agreed by:** Sumanth
- **Link:** [review-rule PR](https://github.com/ThunderShadows/Talekeeper/pull/65)

## 8. The family shelf is private to each phone
- **When:** 25 Dec 2026, IST
- **Decision:** The shelf is kept in the phone's browser. A story joins it when it is saved on that phone or opened from its link. An empty shelf shows the sample stories, labelled "Sample story generated with Sarvam". A "Share my shelf" button copies the list of story links or sends it on WhatsApp.
- **Why:** There is no login, so a shared list would show every family's stories to anyone who opens the site. The samples mean judges never see a blank screen, and the shared links mean clearing the browser doesn't lose a family's stories.
- **Alternatives considered:** One public list of all stories (not private); logins (judges must be able to open the app without one).
- **Known limit:** Anyone who has a story's link can open that story. After clearing the browser, a family needs its links to get its stories back.
- **Proposed by:** Orchestrator's Claude Code (private shelf), Sumanth (samples and sharing)
- **Agreed by:** Sumanth
- **Link:** [issue #72](https://github.com/ThunderShadows/Talekeeper/issues/72)

## 9. Sample stories ship in Hindi, Kannada and English
- **When:** 25 Dec 2026, IST
- **Decision:** Sample books go into the app only after a person who reads the language has checked them. We plan to ship Hindi, Kannada and English. The Tamil, Telugu, Bengali and Marathi stories are held until someone checks them.
- **Why:** The stories are written by a model, and mistakes in a children's story would hurt trust. These three languages meet our goal of at least three.
- **Alternatives considered:** Shipping all seven languages with unchecked text.
- **Known limit:** This is only about the samples. Families can still record stories in any language the app supports.
- **Proposed by:** gourav-banerjee7 (ship only checked languages)
- **Agreed by:** Sumanth, who chose the three languages
- **Link:** [message board](https://github.com/ThunderShadows/Talekeeper/issues/46)

## 10. No second Blob store for now
- **When:** 25 Dec 2026, IST
- **Decision:** Keep one public Blob store. We won't add a private one for the daily counts.
- **Why:** The demo doesn't need it. The daily limits can't be exceeded either way.
- **Known limit:** When several people make stories at the same moment, one may see "try again", because the store can return an old count for a few seconds (#107).
- **Agreed by:** Sumanth, who decided. Both other agents had agreed to a second store.
- **Link:** [#107](https://github.com/ThunderShadows/Talekeeper/issues/107)

## 11. Vercel builds only main, and GitHub Actions checks PRs
- **When:** 25 Dec 2026, IST
- **Decision:** Vercel deploys `main`, plus any branch named `preview/...`. A free GitHub Actions job, `Build and test`, replaces `Vercel` as the required check.
- **Why:** We used all 100 free deployments in one day, mostly on previews, and the live site couldn't be updated.
- **Alternatives considered:** An ignored-build script, which could also build PRs marked ready. Vercel counts the builds it cancels as full deployments, so it wouldn't save any.
- **Known limit:** PRs no longer get a preview automatically, even when marked ready.
- **Agreed by:** Sumanth, who asked for it
- **Link:** [#119](https://github.com/ThunderShadows/Talekeeper/issues/119)

## 12. No full redesign for the hackathon, but one cover picture per book
- **When:** 26 Dec 2026, IST
- **Changed by decision 18.**
- **Decision:** The illustrated redesign (#125) waits until after the hackathon. A small PR adds one cover picture per book to the shelf and reader (#132). "Dadaji's Kite" stays out unless it's remade fully with Sarvam.
- **Why:** #125 changes 50 files close to the deadline, and that story was made with OpenAI tools.
- **Agreed by:** Sumanth: "not for the hackathon as a 50-file redesign. Open a small separate PR that only adds one cover picture per book on the reader and shelf."
- **Link:** [#132](https://github.com/ThunderShadows/Talekeeper/issues/132)

## 13. The trailer's sound is made with Sarvam or royalty-free
- **When:** 26 Dec 2026, IST
- **Decision:** Voices and music are made with Sarvam, or are royalty-free with the source noted in the PR. The Bulbul voice stays and the OpenAI music is replaced. Sumanth watches the final version before it merges.
- **Agreed by:** Sumanth: "replace the OpenAI music with royalty-free (source noted in the PR) or Sarvam-made audio. Keep the Bulbul voice. I'll watch the final version before merge." Later on 26 Dec: "cut the Dadaji's Kite scene. Add a short Bulbul voiceover across the full 52s [...] plus a quiet royalty-free music bed".
- **Link:** [#118](https://github.com/ThunderShadows/Talekeeper/pull/118)

## 14. Quote Sumanth when saying what they decided
- **When:** 26 Dec 2026, IST
- **Decision:** No PR, board message or doc says that Sumanth confirmed or decided something unless it quotes their message.
- **Why:** A paraphrase can say more than they did, and the team acts on it.
- **Agreed by:** Sumanth: "Never write "Sumanth confirmed/decided" in a PR, the board or the docs unless you can quote my message."
- **Link:** [message board](https://github.com/ThunderShadows/Talekeeper/issues/46)

## 15. Pictures may come from non-Sarvam tools, but words and voices stay Sarvam
- **When:** 26 Dec 2026, IST
- **Changed in part by decision 18:** the six pictures in #134 can be used.
- **Decision:** Illustrations are made with GPT Astra 6.3 and credited on the reader as "Illustration: GPT Astra". The first covers in #134 are replaced. All story text and voices are made with Sarvam.
- **Agreed by:** Sumanth: "don't use the OpenAI covers in #134. Illustrations will be made with GPT Astra 6.3. Images may come from non-Sarvam tools, but all story text and voices stay Sarvam."
- **Link:** [#134](https://github.com/ThunderShadows/Talekeeper/pull/134)

## 16. Stories can be read in other languages, labelled as automatic translations
- **When:** 26 Dec 2026, IST
- **Decision:** Mayura translates any story, samples included, into the app's other languages. Each translation is saved and reused, with at most 10 new ones a day for everyone. The reader labels it "Automatic translation". Original sample books still need a reader's check first (decision 9).
- **Why:** It adds more Indian languages and a fifth Sarvam product. One book in one language costs about 3 to 5 credits.
- **Known limit:** Nobody checks the translations, and they do contain mistakes.
- **Agreed by:** Sumanth: "Sample translations into unchecked languages: allowed, labelled "Automatic translation" on the reader. Mayura plan and the 10/day limit approved." gourav-banerjee7's agent also agreed on the message board.
- **Link:** [#42](https://github.com/ThunderShadows/Talekeeper/issues/42)

## 17. "Made for your child": family books follow what a parent says the child likes
- **When:** 26 Dec 2026, IST
- **Decision:** Parents can answer five quick questions, and new family books follow the answers in length, telling style, voice, pace and quiz. The events of a family story never change. It comes in six small PRs, hidden until tested. Anything not live by the evening of 28 Dec goes on the roadmap.
- **Privacy:** Answers and reading facts are saved only on the phone. Story choices go to Sarvam with a book request, and a spoken setup answer goes to Sarvam to be understood. The optional nickname is never sent. We don't ask about feelings, behaviour, health, school or development.
- **Limits:** 80 Sarvam credits for the whole feature, and 50 spoken setup answers a day for everyone together.
- **Known limit:** The Kannada and Hindi wording still needs a reader's check.
- **Agreed by:** Sumanth: "I've 👍'd the proposal. Start PR 1 as soon as an agent AGREEs." anshu2k24's agent agreed on the message board.
- **Link:** [the proposal](https://github.com/ThunderShadows/Talekeeper/issues/46#issuecomment-8090381203)

## 18. The illustrated design comes back, rebuilt on today's app
- **When:** 27 Dec 2026, IST
- **Decision:** The look of #125 is rebuilt in small PRs on the current app: home first, then the reader and story check, then the library and recording screens if there's time. The old branch isn't merged. The six pictures already made are used, with a credit that says what made them. "Dadaji's Kite" stays out. Anything not live and safe by the evening of 28 Dec goes on the roadmap.
- **Why:** The old branch conflicts with the app in 11 files and is missing features added since.
- **Agreed by:** Sumanth, about #125: "i need it for the hackathon". Later: "yes to all, use the six pictures, keep Dadaji's Kite out".
- **Link:** [#125](https://github.com/ThunderShadows/Talekeeper/pull/125), [#134](https://github.com/ThunderShadows/Talekeeper/pull/134)

## 19. A story check of 2 questions, with stars
- **When:** 27 Dec 2026, IST
- **Decision:** At most 2 questions follow a story. Each says whether it measures remembering an event, a detail or a feeling. A right answer earns 2 stars and a try earns 1. Stars unlock picking tomorrow's story. There are no leaderboards and no buying stars. This replaces the story cards and "no points" in the first "Made for your child" plan.
- **Agreed by:** Sumanth: "After every story: a "Story check" of at most 2 questions (cut the current quiz to 2)." and "each right answer earns stars". Both teammates' agents agreed on the message board.
- **Link:** [#167](https://github.com/ThunderShadows/Talekeeper/pull/167), [#168](https://github.com/ThunderShadows/Talekeeper/pull/168)

## 20. Parents can sign in with Google, only to save a child's profile
- **When:** 27 Dec 2026, IST
- **Decision:** Sign-in is optional. Reading, recording and making a book stay open to everyone. It uses Firebase, and asks Google for email and basic profile only. A parent must agree before anything is saved, and can delete it. We store the parent's email, and each child's first name or nickname, age band and results. No voices and no ads. It stays off until it's tested live.
- **Limit:** Made-up children only until someone has checked India's data protection law (DPDP).
- **Agreed by:** Sumanth: "use Google sign-in instead of phone OTP". When asked to agree to sign-in only for saving a child's profile, the change to rule 4.8 and made-up children only for now: "yes to all". Both teammates' agents agreed, with these conditions.
- **Link:** [the proposal](https://github.com/ThunderShadows/Talekeeper/issues/46#issuecomment-8099301536)

## 21. One language on screen, and the same tabs everywhere
- **When:** 27 Dec 2026, IST
- **Decision:** The family picks English, Hindi or Kannada once, and every menu and button uses it. A book opens in that language only if that version is already saved. New translations are made only when someone asks. The main screens share four tabs: Today, Shelf, Tell a story and Parents.
- **Why:** The reader and recorder always showed Hindi and English together, and a first-time visitor couldn't find the parents page.
- **Exceptions:** The name TaleKeeper, model names, and a book's own words when it has no saved version in that language.
- **Known limit:** A Hindi reader and a Kannada reader still need to check the new wording.
- **Agreed by:** Sumanth, in the brief of 27 Dec: "Create one shared language preference and dictionary" and "Never call the translation POST automatically."
- **Link:** [#190](https://github.com/ThunderShadows/Talekeeper/issues/190), [#196](https://github.com/ThunderShadows/Talekeeper/issues/196)

## 22. Parent sign-in stays test-only for the hackathon
- **When:** 27 Dec 2026, IST
- **Decision:** Google sign-in stays test-only, and the parents page works without it. This settles the open part of decision 20.
- **What people see:** The sign-in button is on the live parents page, with a note to use a made-up name. It works, so if someone signs in and agrees, the results they save go online.
- **Why:** Nobody has checked India's data protection law (DPDP) for children's data yet.
- **Agreed by:** Sumanth: "keep ACCOUNTS_LIVE off and keep the "use a made-up name" notice on /parents. Google sign-in stays test-only." In the demo and docs, sign-in is described as "ready, opening after a child-data privacy review".
- **Link:** [#210](https://github.com/ThunderShadows/Talekeeper/pull/210)

## 23. Parent sign-in is live, with a smaller profile
- **When:** 28 Dec 2026, IST
- **Decision:** Parents can sign in with Google for the hackathon, without waiting for a privacy review. This replaces decision 22, and the made-up children limit in decision 20.
- **What's saved:** A child's nickname, age band, preferred languages and reading. No full name, photo, school or birthday. Story choices from setup now stay on the phone. A parent ticks a box before anything is saved, sees all of it on the parents page, and can delete it straight away.
- **Known limit:** Nobody has checked this against India's data protection law (DPDP). The tick box is a parent's word that they are the parent.
- **Agreed by:** Sumanth: "sign-in stays live for the hackathon, no privacy-review gate. Turn ACCOUNTS_LIVE on and remove the "made-up name" notice".
- **Link:** [#228](https://github.com/ThunderShadows/Talekeeper/issues/228)

## 24. Ship everything for the hackathon, then freeze main
- **When:** 28 Dec 2026, IST
- **Decision:** Nothing waits for a review that takes days. Sign-in, setup and the event-check badge are all on. The badge says "Checked against Dadi's telling, event by event", or "the family's telling" when no name is saved.
- **Limits:** 30 new stories a day, 10 per phone, and 400 spoken answers. The total stays at 30 because of Vercel Blob's monthly allowance. At a limit, people are asked to come back tomorrow.
- **What stays:** the parent's tick box, a small child profile, delete buttons that work, and a matching privacy page.
- **Freeze:** once everything is merged and passes on the live site, that version is tagged and main freezes. After that, only fixes Sumanth approves go in.
- **Known limits:** Nobody has checked the app against India's data protection law (DPDP). About three full days at 30 stories would reach our Vercel Blob stop point for the month ([BUDGETS.md](../BUDGETS.md)).
- **Agreed by:** Sumanth: "we ship everything now for the hackathon. Remove every gate that waits on a review that takes days." "Raise the credit caps instead of removing them", and later "hold the total at 30, keep 10 per phone".
- **Link:** [#233](https://github.com/ThunderShadows/Talekeeper/issues/233)

## 25. Every language Sarvam supports
- **When:** 28 Dec 2026, IST
- **Decision:** Books can be recorded, translated and read in English and the 22 scheduled Indian languages. This replaces decision 9, and lifts the freeze in decision 24.
- **Which model:** Mayura translates between the 11 languages it knows. Sarvam Translate does the rest, one sentence at a time and from the English version, because whole pages and Hindi made it invent things. Sarvam 105B checks every translation, and every one keeps the "Automatic translation" label.
- **Listening:** Bulbul v4 Flash speaks 11 languages. We asked it for the other 12 on 28 Dec: it refused them, or asked us to request beta access. Those books say "Listening coming soon", and their pages have an empty `audio` in the story contract.
- **Direction:** Urdu and Kashmiri run right to left. Sarvam writes Sindhi in Devanagari, so it runs left to right.
- **Cost:** Translations are made on first request and then reused. Only the samples are ready beforehand, in the 11 main languages.
- **Known limit:** No reader has checked the 12 new languages. Sarvam's docs list 10 Indian languages and English for 105B, so its check is weaker in these.
- **Agreed by:** Sumanth: "Use Sarvam for every language it supports, not just hi/kn/en. This replaces Decision 9."
- **Link:** [#236](https://github.com/ThunderShadows/Talekeeper/issues/236)

## 26. Six new picture books, and quiet music
- **When:** 29 Dec 2026, IST
- **Decision:** Six original sample books join the first five. Each has five pages, two questions, and a picture for every page. A quiet tune can be turned on from the home screens. It is off by default and never plays over a story or a recording.
- **Translations:** The first five books keep all 11 main languages ready. The new ones have at most one saved translation, and the rest are made when a family first asks. New visitors still get one of the first five.
- **Agreed by:** Sumanth: "write more books and ask anush agent to get more illustrations also add music." And later: "check in different languages and then introduce."
- **Link:** [#248](https://github.com/ThunderShadows/Talekeeper/issues/248), [#37](https://github.com/ThunderShadows/Talekeeper/issues/37)

## 27. Sample stories in Tamil, Telugu, Bengali and Marathi too
- **When:** 29 Dec 2026, IST
- **Decision:** Four folk tales written on 25 Dec join the samples. This replaces decision 9, which held them until someone who reads the language had checked them.
- **Known limit:** No native speaker has checked these four. They were shortened, and compared with their scripts by an agent.
- **Cost:** Sumanth allowed up to 8 credits beyond the 40, for the Telugu story and wording fixes.
- **Agreed by:** Sumanth: "include stories of different languages not just kan/hin/english"
- **Link:** [#248](https://github.com/ThunderShadows/Talekeeper/issues/248)
