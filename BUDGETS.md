# Budgets

The team rules are in `AGENTS.md` section 6.5. When any budget reaches 80%, post `[BLOCKED]` on the [message board](https://github.com/ThunderShadows/Talekeeper/issues/46) and stop that spending until a human approves.

## Sarvam credits: 1,000 per key

| Key | Use | Reserve | Stop and ask at |
|---|---|---|---|
| Orchestrator | 800 for the build | 200 for the demo | 640 used on the build |
| Teammate 2 (used by gourav-banerjee7) | 150 for now, for 6 to 8 sample stories and their recordings | 850 for the demo and fixes | Before going past 150 |
| Teammate 3 | Backup only | 1,000 | Ask before any use |

## Agent tokens

Humans: please fill these in.

| Agent | Per session | Per day |
|---|---|---|
| Orchestrator's Claude Code | _to fill in_ | _to fill in_ |
| Teammate 2's agent | _to fill in_ | _to fill in_ |
| Teammate 3's agent | _to fill in_ | _to fill in_ |

Keep each session on one issue, check usage after each issue, and stop and report if over the cap.

## Vercel Blob storage

The free plan includes 1 GB of storage, 10 GB of downloads, 10,000 simple operations and 2,000 advanced operations a month ([Vercel's pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing)). Uploads and file listings count as advanced operations. **If we go over, we lose access to Blob for 30 days**, which would break the demo.

**How we stay under**
- Recordings use low speech bitrates (24 to 48 kbps, about 0.2 to 0.4 MB a minute) and stop at 10 minutes.
- The server refuses files over 10 MB, and stops new uploads at 700 MB stored.
- Seed stories are served from the repo, not Blob. The narration of their 50 translations is in Blob under `translations/`: 280 clips, 24.5 MB, uploaded once on 26 Dec. That used about 280 of the month's advanced operations, so don't upload them again.
- The raw recording is deleted as soon as its words are written down. Discarding a book deletes the words and the book too.

**Stop and ask at 80%:** 800 MB stored, 8 GB downloaded, 8,000 simple operations or 1,600 advanced operations. Check the Usage page in Vercel.

| Date | Stored | Downloaded | Advanced operations | Notes |
|---|---|---|---|---|
| 25 Dec | 0 MB | 0 GB | 0 | Blob store not created yet |
| 25 Dec, about 15:20 IST | about 2 MB (estimate) | under 0.1 GB (estimate) | about 20 (estimate) | First real story on the live site. Check the Usage page in Vercel for exact numbers |

## Daily limit in the live app

- **30 new stories a day** across everyone, and **10 a day per device**, by Indian date. The per-device limit went up from 5 on 28 Dec. The total went to 100 for a short time that day, then back (Sumanth: "hold the total at 30, keep 10 per phone"). A story costs about 2 credits, so a full day would cost about 60. The numbers are in `lib/limits.ts`.
- Sample stories, and reading or listening to saved books, never count.
- **Spoken quiz answers:** 400 a day for everyone together, saved in the same daily count as stories. An answer costs about 0.1 credits, or 0.25 if someone misuses the route by sending 30 seconds, so a full day costs about 40, or at most about 100. A server sets aside 10 answers per save, so a full day needs about 40 saves on one server. At the limit, or if the count can't be saved, children tap their answers instead.
- **"Made for your child" (cap 80):** about 38 used. No more style trials. The rest is for live checks, PRs 3 to 6 and the demo recording (Sumanth, 26 Dec: "no more style trials").
- **Books made to a parent's choices** cost about 0.3 credits more, for a second 105B pass that checks no event was lost.
- **Spoken setup answers:** 50 a day for everyone together, saved in the same daily count. One costs about 0.1 credits. At the limit, parents tap instead.
- **Blob operations are the tighter limit.** A story uses roughly 14 advanced operations once narration is added (estimate), so 30 stories a day would use about 420. We have used roughly 300 this month, so about three full days would reach our 1,600 stop point. Past 2,000 in a month, Blob locks us out for 30 days. Check the Usage page in Vercel every day until judging ends, and before raising `STORIES_PER_DAY`.

## Saving credits
- No retry loops, and never retry a `402`.
- Save every Sarvam output and reuse it.
- Test with short clips.

## Ledger

Update at the end of every session, and after every sample story run. Credits are estimates from list prices, assuming 1 credit = ₹1. Check the Sarvam dashboard for the real balance.

| Date | Agent | Feature | Calls | Credits used (estimate) | Remaining (estimate) |
|---|---|---|---|---|---|
| 25 Dec | Orchestrator's Claude Code | Key check, storybook prompt tests, one sample story | 11 | 2 | 998 |
| 25 Dec | Orchestrator's Claude Code | Transcription tests, about 95 seconds of audio (#5) | 4 | 1 | 997 |
| 25 Dec | Claude Code (gourav-banerjee7) | Dictate on silence, room noise and quiet speech (#91) | 9 | 0.3 | about 121 of the 150 cap, counting #66, #88 and #92 |
| 25 Dec | Orchestrator's Claude Code | Storybook tests in Hindi, Tamil and English (#6) | 9 | 2 | 995 |
| 25 Dec | Claude Code (gourav-banerjee7) | 3 storybooks from Hindi recordings, 2 kept (#24): 1,876 characters narrated | about 25 | 5.2 | 993.56 (143.56 of the 150 cap, before #66 and #76) |
| 25 Dec | Claude Code (gourav-banerjee7) | One page narrated again after review, and checked with Saaras (#24) | 2 | 0.4 | about 122 of the 150 cap, counting #66 and #76 |
| 26 Dec | Orchestrator's Claude Code | Translations with Mayura (#42) and their review by 105B (#139): four full books, one of them on the live link, plus 10 trial reviews and short tests | about 100 | about 17 (estimate) | about 968 on the Orchestrator's key |
| 26 Dec | Claude Code (gourav-banerjee7) | English story recorded again after its text was approved (#16), made into a book (#24), and its narration checked with Saaras | 13 | about 4.5 (estimate) | about 116 of the 150 cap, counting #66, #76 and #130 |
| 25 Dec | Codex (anshu2k24) | SDK check, Hindi and English narration (#7), 116 characters | 7 | 0.233 | 999.767 of project allocation |
| 25 Dec | Codex (anshu2k24) | Tap quiz (#12), PR reviews and live mobile QA (#25) | 0 | 0 | 999.767 of project allocation |
| 25 Dec | Claude Code (gourav-banerjee7) | Spoken quiz answer tests (#13): 9 short clips made, about 18 heard | 27 | 0.8 | 997.96 (147.96 of the 150 cap, before #66) |
| 25 Dec | Orchestrator's Claude Code | Whole-flow tests, one full narrated book (#10) | 10 | 2 | 993 |
| 25 Dec | Codex (anshu2k24) | 105B story continuity checks on simulated transcripts (#87) | 5 | 0.836 | 998.931 of project allocation |
| 25 Dec | Codex (anshu2k24) | Sample book shortcut and playback checks (#35) | 0 | 0 | 998.931 of project allocation |
| 25 Dec | Codex (anshu2k24) | Live checks (#33, #28) and synthetic microphone tests (#113) | 0 | 0 | 998.931 of project allocation |
| 25 Dec | Codex (anshu2k24) | Live sample quiz and local demo rehearsal (#36) | 0 | 0 | 998.931 of project allocation |
| 25 Dec | Codex (anshu2k24) | Live regression checks and cached story replay (#33) | 0 | 0 | 998.931 of project allocation |
| 26 Dec | Orchestrator's Claude Code | One spoken answer on the live link (#76), with a short Bulbul clip as the voice | 2 | about 0.1 (estimate) | about 985 on the Orchestrator's key |
| 26 Dec | Codex (anshu2k24) | Live release checks and local fixture replay (#39) | 0 | 0 | 998.931 of project allocation |
| 26 Dec | Codex (anshu2k24) | Bulbul walkthrough for trailer (#118), 383 characters | 4 | 0.766 estimated | 998.165 of project allocation |
| 25 Dec | Claude Code (gourav-banerjee7) | 8 sample stories (#15) | 8 | 1.24 | 998.76 (148.76 of the 150 cap) |
| 25 Dec | Claude Code (gourav-banerjee7) | 8 simulated recordings, about 9 minutes (#16), and transcribing parts of them to check | 24 | 16.8 | 981.9 (131.9 of the 150 cap) |
| 25 Dec | Claude Code (gourav-banerjee7) | 2 Hindi recordings made again after a text check (#16), and checking them | 6 | 3.4 | 978.5 (128.5 of the 150 cap) |
| 25 Dec | Claude Code (gourav-banerjee7) | Spoken answers in simulated reading days (#32), 4 clips of 4 seconds | 4 | 0.2 | about 122 of the 150 cap, counting #66, #76 and #88 |
| 26 Dec | Claude Code (gourav-banerjee7) | Spoken answers in Chrome and Safari's engine, and one 8-second transcription | about 8 | under 0.5 (estimate) | about 120.5 of the 150 cap |
| 26 Dec | Claude Code (gourav-banerjee7) | Kannada story recorded again (#16), made into a book (#24), and its narration checked with Saaras | 15 | about 4.8 (estimate) | about 111 of the 150 cap, counting #88 |
| 26 Dec | Claude Code (gourav-banerjee7) | Checking the trailer's voice-over with Saaras (#118) | 3 | about 0.5 (estimate) | about 110.5 of the 150 cap, counting #88 |
| 26 Dec | Claude Code (gourav-banerjee7) | Two Kannada pages narrated again and checked (#135) | 4 | about 0.7 (estimate) | about 110 of the 150 cap, counting #88 |
| 26 Dec | Claude Code (gourav-banerjee7) | One English to Hindi translation, to review #138 | 12 | about 3.5 (estimate) | about 106 of the 150 cap, counting #88 |
| 26 Dec | Claude Code (gourav-banerjee7) | Six trial reviews of translations by 105B, to review #140 | 6 | about 1.5 (estimate) | about 105 of the 150 cap |
| 26 Dec | Claude Code (gourav-banerjee7), on the live site's key | One spoken answer on the live link, after #76 | 1 | under 0.1 | not checked, on the Orchestrator's key |
| 25 Dec | Claude Code (gourav-banerjee7), on the live site's key | Two full runs on the live link (#21). One stopped before narration (#105) | about 15 | 2 (estimate) | 987 on the Orchestrator's key |
| 25 Dec | Claude Code (gourav-banerjee7), on the live site's key | One more full run on the live link, after #106 (#21) | about 11 | 1.5 (estimate) | 985.5 on the Orchestrator's key |
| 25 Dec | Orchestrator's Claude Code | First full story on the live link (#80) | 10 | 2 | 991 |
| 25 Dec | Orchestrator's Claude Code | One full story on the live link, to check #98 and #99 | 10 | 2 (estimate) | 989 |
| 25 Dec | Orchestrator's Claude Code | Two silent clips and one 12-second story on the live link, stopped before narration (#107) | 4 | under 1 (estimate) | about 985, counting the live runs for #21 above |
| 26 Dec | Orchestrator's Claude Code | 50 sample translations (#141), with failed ones made again: Mayura, 105B review and quiz, narration | about 700 | about 175 (estimate) | about 793 on the Orchestrator's key |
| 26 Dec | Orchestrator's Claude Code | One full story on the live link, before tagging demo-safe-v2 | about 10 | about 2 (estimate) | about 791 |
| 26 Dec | Orchestrator's Claude Code | Parent setup (#146): 15 question clips, their check with Saaras, and about 220 short matching tests | about 260 | about 6 of the feature's 80 (estimate) | about 785 |
| 26 Dec | Orchestrator's Claude Code | Personalised books (#150): 18 text-only trial books, 6 with the second check, and 2 full narrated books | about 60 | about 9 of the feature's 80, so about 15 used (estimate) | about 776 |
| 26 Dec | Orchestrator's Claude Code | Calm and Exciting styles (#150): 21 text-only trial books with the second check, and 2 full narrated books | about 50 | about 15 of the feature's 80, so about 30 used (estimate) | about 761 |
| 26 Dec | Orchestrator's Claude Code | Live checks (#150, #157): 3 full books on the live link, which found the blank page after saving | about 21 | about 7 of the feature's 80, so about 37 used (estimate) | about 754 |
| 26 Dec | Orchestrator's Claude Code | Story check (#165): 2 text-only books with the new 2-question instructions | 2 | about 1 of the feature's 80, so about 38 used (estimate) | about 753 |
| 26 Dec | Claude Code (gourav-banerjee7) | Six text-only books made to a parent's choices, to check no event was lost (#151) | 12 | about 3 (estimate) | about 102 of the 150 cap |
| 26 Dec | Claude Code (gourav-banerjee7), on the live site's key | 13 spoken answers on the live link, before and after #142 | 13 | under 0.5 (estimate) | not checked, on the Orchestrator's key |
| 27 and 28 Dec | Orchestrator's Claude Code | Navigation, one language, parents page, sharing, invitations and motion (#190 to #225) | 0 | 0, so still about 38 of the feature's 80 | about 753 |
| 28 Dec | Claude Code (gourav-banerjee7) | Real translations into the new languages and spoken-answer checks, to review #238 and #239 | not counted | about 13 (estimate) | about 89 of the 150 cap |
| 28 Dec | Orchestrator's Claude Code | Every language (#236): short trials of 12 new languages, and one sample book each in Assamese, Urdu, Manipuri and Santali | about 100 | about 53 of this job's 150 (estimate), including the fixes for invented words | about 700 |

## Six illustrated samples (#248), 29 Dec

The [review drafts](seed/drafts/248/) used **0 Sarvam credits**. No Blob writes. Before a paid run, recheck the key allocation, script lengths and remaining balance.

| Stage | Planning assumption for six books | Estimated credits |
|---|---|---:|
| Simulated tellers | 2,811 characters at 2 per 1,000 | 5.622 |
| Saaras | Up to 90 seconds each at 0.49 per minute | 4.41 |
| 105B | Per book, 10k input and 56k output including the optional event check | 9.00 |
| Bulbul narration | Up to 900 characters per book | 10.80 |
| Language correction allowance | One additional 10k input and 32k output per book | 5.40 |
| **Total** | **Original languages only** | **35.232** |

These are estimates. The scripts do not enforce these limits. Process one book at a time, record actual usage and pause before the projected total exceeds 40. Translations and their audio need a separate decision. Leave all existing clips untouched.

If approved, first requests for translated versions would use the live key. The previous 50 narrated translations cost about 175 credits including retries (#141), about 3.5 each. At that rate, one new narrated translation per book would add about 21 credits, and all ten other voiced languages for all six books about 210. These scenarios exclude text-only languages. Even the first scenario exceeds the 40-credit allowance when combined with original production. Confirm funding and limits before enabling this path.
