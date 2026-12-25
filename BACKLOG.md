# Backlog: issues for TaleKeeper

Repo: https://github.com/ThunderShadows/Talekeeper

45 issues, already created on GitHub as #1 to #45. Day = milestone. Any agent can take any issue; `side:*` labels show the area, not an owner. Claim before starting (`AGENTS.md`, section 6.1).

## Day 1

### 1. Bootstrap repo: kit files, secrets hygiene and project skeleton

- **Milestone:** Day 1
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

The public repo ThunderShadows/Talekeeper exists and was empty on Dec 25. Add AGENTS.md, CLAUDE.md, BACKLOG.md and create_issues.sh from the kit. Add .gitignore (including .env), .env.example with SARVAM_API_KEY empty, a minimal runnable skeleton, README.md, CHANGELOG.md, DAILY_CHECKLIST.md, docs/STATUS.md with a section per role, and empty seed/ and tests/ folders. Run create_issues.sh once.

**Acceptance criteria**
- [ ] Repo is public and contains the kit files.
- [ ] .env is ignored; no key appears in git history.
- [ ] App starts locally with one command documented in the README.
- [ ] CHANGELOG.md, DAILY_CHECKLIST.md and docs/STATUS.md exist.
- [ ] Labels, milestones and backlog issues exist on GitHub.

### 2. Choose a simple stack and record the decision

- **Milestone:** Day 1
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `docs`, `mvp`

Pick the simplest stack that can ship in 5 days, keep the Sarvam key server-side, and deploy to a free live link. Write a short Decisions note in the README.

**Acceptance criteria**
- [ ] README has a Decisions section explaining the stack and why.
- [ ] Sarvam calls happen server-side only.
- [ ] The Orchestrator has seen the choice.

### 3. Define the story contract

- **Milestone:** Day 1
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Write docs/STORY_CONTRACT.md: what a finished story contains (id, title, language, teller, pages with text and narration audio, quiz questions and answers, created date, and a sample flag for stories generated with Sarvam). Include one sample story that follows it. Merge on Day 1 so any agent can generate seed data in the right shape.

**Acceptance criteria**
- [ ] docs/STORY_CONTRACT.md is merged to main on Day 1.
- [ ] A sample story matching the contract is committed.
- [ ] The contract includes the sample flag.

### 4. Record a story by voice on a phone

- **Milestone:** Day 1
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

A big record button for grandparents: start, stop, play back, re-record. Handle microphone permission denial kindly. Support recordings longer than 30 seconds, and allow uploading an audio file so simulated recordings can go through the same flow.

**Acceptance criteria**
- [ ] Works in a mobile browser at phone sizes.
- [ ] Buttons are large and labelled simply.
- [ ] Recording can be played back before submitting.
- [ ] An audio file can be submitted through the same flow.

### 5. Transcribe recordings with Saaras v4

- **Milestone:** Day 1
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Send the recording to Saaras (model saaras:v4). Use REST for clips up to 30 seconds and the Batch API for longer stories. Keep the detected language_code.

**Acceptance criteria**
- [ ] An Indian-language recording returns a transcript.
- [ ] Recordings longer than 30 seconds work.
- [ ] The literal string saaras:v4 appears in code.
- [ ] Transcript is saved with the story.

### 6. Turn the transcript into a kid-friendly storybook with Sarvam 105B

- **Milestone:** Day 1
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Use sarvam-105b to clean the transcript, simplify for children, add a title and split into short pages. Ask for structured JSON matching the story contract.

**Acceptance criteria**
- [ ] Output has a title and 3 or more short pages in the story's language.
- [ ] Output follows docs/STORY_CONTRACT.md.
- [ ] The literal string sarvam-105b appears in code.
- [ ] Result is cached.

### 7. Narrate each page with Bulbul v4 Flash

- **Milestone:** Day 1
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Generate narration per page with model bulbul:v4-flash and a warm storytelling voice. Store the audio with the story.

**Acceptance criteria**
- [ ] Each page has playable audio in the story's language.
- [ ] The literal string bulbul:v4-flash appears in code.
- [ ] Audio is cached and not regenerated on repeat views.

### 8. Reading screen with a sample story and first live link

- **Milestone:** Day 1
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`, `deploy`

Storybook reading screen against the sample story: page text, play or pause narration, next and previous page. Get a first deployment on a free live link (ask the Orchestrator before any account login).

**Acceptance criteria**
- [ ] Sample story can be read and heard page by page on a phone.
- [ ] A live link opens without login.
- [ ] Deployment steps are noted in the README.

### 9. Draft build Post 1 (kickoff)

- **Milestone:** Day 1
- **Area:** side:docs (any agent can claim this)
- **Labels:** `side:docs`

Draft Post 1 announcing TaleKeeper, the Read More Books track and the plan. Include @SarvamAI, @SarvamForDevs and #SarvamYearEndHackathon. Save in docs/posts/. Humans post it.

**Acceptance criteria**
- [ ] docs/posts/post-1.md exists with the tags and hashtag.
- [ ] No invented facts or numbers.

## Day 2

### 10. Connect recording, storybook and narration into one flow

- **Milestone:** Day 2
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

From the record screen, go through transcription, storybook creation and narration with clear progress states, then show the finished storybook for review before saving.

**Acceptance criteria**
- [ ] One continuous flow from recording to a saved, narrated storybook.
- [ ] Progress and error states are simple.
- [ ] The teller can re-record or discard.

### 11. Daily reading: today's story

- **Milestone:** Day 2
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Home screen with one Today's story and big buttons. The child listens while following the text. Mark the story read when finished.

**Acceptance criteria**
- [ ] Today's story is shown on open.
- [ ] Finishing marks it read for today.
- [ ] Works well on a phone.

### 12. Remember-it quiz generated with Sarvam 105B

- **Milestone:** Day 2
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

After the story, ask about 3 simple questions. Generate them with sarvam-105b when the story is created and store them. Tap answers supported.

**Acceptance criteria**
- [ ] Quiz appears after the story.
- [ ] Questions are answerable from the story.
- [ ] Score is shown.
- [ ] Quiz is stored, not regenerated.

### 13. Answer quiz questions by voice with Dictate

- **Milestone:** Day 2
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Let the child answer by speaking. Send the clip to Dictate (POST /v2/dictate) and compare the cleaned text with the expected answer, allowing small variations.

**Acceptance criteria**
- [ ] A spoken answer is transcribed and marked right or wrong.
- [ ] The word dictate appears in code.
- [ ] Tap answering works as a fallback.

### 14. Friendly loading and error handling for Sarvam calls

- **Milestone:** Day 2
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Handle slow processing, microphone problems, 403, 402 and 429 clearly. Don't retry on 402. Respect Retry-After on 429.

**Acceptance criteria**
- [ ] Each failure shows a simple message and a retry option where sensible.
- [ ] No infinite retry loops.

### 15. Generate 5 to 6 sample stories with Sarvam 105B

- **Milestone:** Day 2
- **Area:** side:qa (any agent can claim this)
- **Labels:** `side:qa`

Use the Sarvam key assigned in BUDGETS.md. Write 5 to 6 short grandparent-style stories in at least 3 Indian languages, ideally retellings of public-domain folk tales such as the Panchatantra. Save text and metadata in seed/stories/.

**Acceptance criteria**
- [ ] 5 to 6 stories saved in seed/stories/.
- [ ] At least 3 Indian languages.
- [ ] Each story notes its source tale and that it was generated with sarvam-105b.

### 16. Make simulated grandparent recordings with Bulbul

- **Milestone:** Day 2
- **Area:** side:qa (any agent can claim this)
- **Labels:** `side:qa`

Read each sample story aloud with bulbul:v4-flash in a warm, older-sounding voice. Save audio in seed/recordings/ with a manifest.

**Acceptance criteria**
- [ ] One audio file per sample story in seed/recordings/.
- [ ] Manifest lists file, language and voice.
- [ ] Labelled as simulated recordings generated with Sarvam.

### 17. Smoke test checklist and test setup

- **Milestone:** Day 2
- **Area:** side:qa (any agent can claim this)
- **Labels:** `side:qa`

Write tests/SMOKE_CHECKLIST.md covering the core flow on a mobile viewport, and set up a simple way to run smoke or end-to-end checks against the live link, kept inside tests/.

**Acceptance criteria**
- [ ] tests/SMOKE_CHECKLIST.md exists.
- [ ] Checks can run against the live link without changing app code.

### 18. Draft Checkpoint 2 answers and build Post 2

- **Milestone:** Day 2
- **Area:** side:docs (any agent can claim this)
- **Labels:** `side:docs`

Draft answers for the day's checkpoint once its prompt is known (human Teammate 3 shares it), and draft Post 2 (progress). Save in docs/checkpoints/ and docs/posts/.

**Acceptance criteria**
- [ ] Drafts exist for the day's checkpoint (if announced) and Post 2.
- [ ] Post includes the tags and hashtag.

## Day 3

### 19. Family story shelf

- **Milestone:** Day 3
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

List all saved stories with title, teller and language. Open any story to read or listen again.

**Acceptance criteria**
- [ ] All saved stories appear on the shelf.
- [ ] Opening a story starts reading with narration.

### 20. Streak and progress

- **Milestone:** Day 3
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Track days read in a row, stories finished and quiz scores. Show the streak on the home screen.

**Acceptance criteria**
- [ ] Streak increases after a day's reading and resets after a missed day.
- [ ] Progress survives a reload.

### 21. End-to-end integration

- **Milestone:** Day 3
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

A newly recorded story appears on the shelf and can be today's story, with its quiz and streak update.

**Acceptance criteria**
- [ ] Record, storybook, read, quiz, streak works in one run on the live link.
- [ ] Leaderboard stage Building is reachable.

### 22. Mobile polish and installable to home screen

- **Milestone:** Day 3
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Make the app installable to the phone home screen with name, icon and full-screen display. Check small screens.

**Acceptance criteria**
- [ ] Browser offers install or Add to home screen.
- [ ] No horizontal scrolling at 360 px width.

### 23. Stable live deployment

- **Milestone:** Day 3
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `deploy`, `mvp`

Live link redeploys from main and has SARVAM_API_KEY set in the host's secret settings by the Orchestrator.

**Acceptance criteria**
- [ ] Live link serves latest main.
- [ ] Key is set on the host, not in the repo.

### 24. Run simulated recordings through the real story flow

- **Milestone:** Day 3
- **Area:** side:qa (any agent can claim this)
- **Labels:** `side:qa`

Feed the simulated grandparent recordings through the real record, transcribe, storybook and narration flow. Save the resulting storybooks in the contract shape under seed/storybooks/, and file bugs for failures.

**Acceptance criteria**
- [ ] Each simulated recording produces a storybook in the contract shape.
- [ ] Failures are filed as bug issues labelled side:qa.

### 25. Test the live deploy on mobile and file bugs

- **Milestone:** Day 3
- **Area:** side:qa (any agent can claim this)
- **Labels:** `side:qa`, `bug`

Run the smoke checklist against the live link at phone sizes. File each problem as an issue labelled bug and side:qa with steps, expected and actual result, viewport and commit or link.

**Acceptance criteria**
- [ ] Checklist results recorded in tests/.
- [ ] Bugs filed with reproduction details.

### 26. Draft Checkpoint 3 answers and build Post 3

- **Milestone:** Day 3
- **Area:** side:docs (any agent can claim this)
- **Labels:** `side:docs`

Draft the day's checkpoint answers and Post 3 (first full run).

**Acceptance criteria**
- [ ] Drafts exist.
- [ ] Post includes the tags and hashtag.

## Day 4

### 27. Label sample stories in the app

- **Milestone:** Day 4
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Show 'sample stories generated with Sarvam' on stories with the sample flag, on the shelf and story screen.

**Acceptance criteria**
- [ ] Sample stories are visibly labelled.
- [ ] Real recordings are not labelled as samples.

### 28. Load seed storybooks into the app

- **Milestone:** Day 4
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Make the committed seed storybooks from seed/ appear on the shelf and play without new Sarvam calls.

**Acceptance criteria**
- [ ] Seed stories show on the live link.
- [ ] No Sarvam calls are made to play them.

### 29. Fix bugs reported by QA

- **Milestone:** Day 4
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `bug`, `mvp`

Fix open bug issues, blocking ones first, and comment the fix on each.

**Acceptance criteria**
- [ ] Blocking bugs fixed and verified on the live link.
- [ ] Remaining bugs listed with priority.

### 30. README with setup steps, live link and Sarvam products

- **Milestone:** Day 4
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `docs`, `mvp`

README opens with the Read More Books fit. Include what it does, Sarvam products used and where, setup steps, environment variables, how to run, live link, demo video link, Decisions note and team roles. Product copy comes from docs/README_COPY.md.

**Acceptance criteria**
- [ ] A new person can run it from the README alone.
- [ ] Live link is present.
- [ ] Sarvam products are listed.

### 31. Collect Sarvam API feedback notes

- **Milestone:** Day 4
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `docs`

Keep docs/SARVAM_FEEDBACK_NOTES.md with bugs, rough edges or ideas found while building, for the product feedback form (+10). Any agent may add notes from seed generation and testing.

**Acceptance criteria**
- [ ] Notes file has specific, detailed items.

### 32. Simulate multi-day kid reading sessions

- **Milestone:** Day 4
- **Area:** side:qa (any agent can claim this)
- **Labels:** `side:qa`

Run the daily read, quiz (tap and spoken via Dictate where possible) and streak flow across several simulated days, including a missed day. Record results in tests/SIMULATED_SESSIONS.md, labelled as simulated.

**Acceptance criteria**
- [ ] Several simulated days recorded.
- [ ] Streak increase and reset observed.
- [ ] Results labelled as simulated.

### 33. Retest fixes and regression check on the live link

- **Milestone:** Day 4
- **Area:** side:qa (any agent can claim this)
- **Labels:** `side:qa`, `bug`

Retest fixed bugs, rerun the smoke checklist, and close or comment on verified fixes.

**Acceptance criteria**
- [ ] Each fixed bug retested.
- [ ] Results recorded.

### 34. Draft Checkpoint 4 answers, build Post 4 and README product copy

- **Milestone:** Day 4
- **Area:** side:docs (any agent can claim this)
- **Labels:** `side:docs`

Draft the day's checkpoint answers, Post 4, and product copy for the README (saved in docs/README_COPY.md for the Orchestrator to use).

**Acceptance criteria**
- [ ] Drafts exist.
- [ ] docs/README_COPY.md exists.
- [ ] Sample stories described honestly.

## Day 5

### 35. Sample story option for judges

- **Milestone:** Day 5
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Let a judge who can't record see the story-creation result using a simulated recording from seed/recordings/.

**Acceptance criteria**
- [ ] A judge can see a finished storybook without recording.

### 36. Demo-ready state

- **Milestone:** Day 5
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `mvp`

Put the live app in a clean state: seed stories present and labelled, no test junk. Check it against the demo script in docs/.

**Acceptance criteria**
- [ ] Live link is clean.
- [ ] Demo script steps work on the live link.

### 37. Bug buffer and final fixes

- **Milestone:** Day 5
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `bug`

Reserve time for last fixes. Only fix; no new features.

**Acceptance criteria**
- [ ] No known blocking bugs on the live link.

### 38. Submission package check

- **Milestone:** Day 5
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `docs`, `human-task`

Check everything Shipped needs: final submission, README with setup steps, working link or demo video. Compare with the Discord submission instructions shared by Teammate 3 and list gaps.

**Acceptance criteria**
- [ ] Checklist complete or gaps listed.
- [ ] Humans reminded to submit before 12 AM IST Dec 30.

### 39. Final QA pass on the live link

- **Milestone:** Day 5
- **Area:** side:qa (any agent can claim this)
- **Labels:** `side:qa`, `bug`

Full smoke checklist on the live link at phone sizes, including seed stories and labels. File any remaining bugs.

**Acceptance criteria**
- [ ] Final QA results recorded in tests/.
- [ ] Remaining bugs filed.

### 40. Demo script and storyboard (about 2.5 minutes)

- **Milestone:** Day 5
- **Area:** side:docs (any agent can claim this)
- **Labels:** `side:docs`

Write docs/DEMO_SCRIPT.md with timings: hook, simulated grandparent recording through the flow, storybook and narration, child reads and answers the quiz, streak and shelf, sample stories labelled, closing card.

**Acceptance criteria**
- [ ] Script with timings exists.
- [ ] Sample content described as generated with Sarvam.

### 41. Draft Checkpoint 5 answers, build Post 5 and final submission write-up

- **Milestone:** Day 5
- **Area:** side:docs (any agent can claim this)
- **Labels:** `side:docs`, `human-task`

Draft the day's checkpoint answers, Post 5 (launch), and the final submission write-up in docs/SUBMISSION.md, following the Discord instructions.

**Acceptance criteria**
- [ ] Drafts exist.
- [ ] Submission write-up matches the Discord instructions if known.

### 42. Language switch with Mayura or Sarvam-Translate

- **Milestone:** Day 5
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `nice-to-have`

Read the same story in another Indian language. Translate pages, then narrate. Cache results.

**Acceptance criteria**
- [ ] Story can switch to a second language.
- [ ] Only if the MVP is solid.

### 43. Share a story link on WhatsApp

- **Milestone:** Day 5
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `nice-to-have`

Share button that sends a link to a story.

**Acceptance criteria**
- [ ] Shared link opens the story on a phone.

### 44. Story from a photographed book page with Document AI

- **Milestone:** Day 5
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `nice-to-have`

Photograph a children's book page, read it with Document AI, and turn it into a narrated story.

**Acceptance criteria**
- [ ] A clear photo becomes a narrated story.
- [ ] Only if the MVP is solid.

### 45. Narration in the grandparent's voice (voice cloning, consent required)

- **Milestone:** Day 5
- **Area:** side:app (any agent can claim this)
- **Labels:** `side:app`, `nice-to-have`, `human-task`

Optional: narrate in a grandparent's own voice with instant voice cloning. Requires clear consent and human approval first.

**Acceptance criteria**
- [ ] Humans approved and consent recorded.
- [ ] Cloned narration can be turned off.

## Notes

- Issues 1 to 3 are the Day 1 bootstrap. Teammate agents start after that PR is merged.
- Claim an issue before starting: add `in-progress` and comment `CLAIMED by <agent>/<person> at <time IST>`.
- Bugs found by QA become new issues labelled `bug`. Any agent can fix them.
- Nice-to-haves only after the MVP works end to end on the live link, and only with the Orchestrator's agreement.
- GitHub issue numbers may differ from the numbers here; refer to issues by title or GitHub number.
