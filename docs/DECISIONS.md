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
