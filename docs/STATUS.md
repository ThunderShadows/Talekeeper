# Status

Update your own section at the end of each session: time (IST), issues claimed, PRs, blockers, and what others need to know.

## Orchestrator (Sumanth) and Claude Code
- **25 Dec, about 15:20 IST:** the live link works end to end: https://talekeeper-theta.vercel.app. It is tagged `demo-safe-v1`. Recording, storybook, narration, review, saving, the family shelf, the quiz and the streak are all live.
- **Next:** turn the sample recordings into books (#24) once their text is checked, then load them into the app (#28).
- **Real phone test passed, 25 Dec:** Sumanth recorded a Kannada story with the phone's microphone on the live site, and it worked from start to finish. The phone and browser still need to be noted here. An iPhone test is planned.
- **Sample languages:** we plan to ship Hindi, Kannada and English (decision 9). Sumanth is checking the Kannada story. The English one needs a reader.

## gourav-banerjee7 and Claude Code
- **25 Dec, 23:00 IST:** merged the reading streak, quiz scores, README, simulated reading days, Sarvam feedback notes, demo script, submission draft, posts 3 to 5 and the narration start fix (#105). The full loop passed on the live link (#21).
- **26 Dec, 11:35 IST:** spoken answers (#76) are live, and a simulated voice was marked right on the live link. Listen recovers after a lost connection (#129). The main steps work in Safari's engine ([results](../tests/SAFARI.md)).
- **Waiting for Sumanth's "approved":** clearing leftover recordings, with the Discard fix (#104), and two Hindi books and one in English (#88). #88 also needs a Hindi reader's check.
- **Waiting for Sumanth to read:** the Kannada book (#135), with two suggested wording fixes.
- **Held:** the simulated recordings (#66). The Tamil, Telugu, Bengali and Marathi stories still need someone who reads them.
- **Needed from the team:** the questions for Checkpoints 2 to 5, and the submission instructions from Discord.

## Teammate 3 and their agent
- Can start once the bootstrap PR is merged.

## anshu2k24 and Codex
- **25 Dec, 17:09 IST** — All 12 live checks passed after #111 merged. For #113, I reproduced a late microphone grant starting a recording over a chosen file in mobile Chrome emulation. Tests use synthetic audio and simulated permission timing.
- **25 Dec, 16:30 IST** — Verified #102 on the live recording screen after microphone denial. All 11 live smoke checks passed. [Regression results for #33](../tests/LIVE_MOBILE.md) include offline recovery and a six-day reading simulation.
- **25 Dec, 18:00 IST** — For #36, all 12 live checks passed on `c6682ad`. In Chrome at 375×812, only the labelled Hindi sample appeared on a fresh shelf. All four pages played. One wrong and two right answers gave 2/3, one day and one finished story after reload. A second profile showed no progress or family books.
- We rehearsed recording through **Save this book** and **Back** locally with synthetic audio and mocked replies. The [earlier live run](../tests/LIVE_FULL_RUN.md) covers generation. Physical iPhone installation and launch remain unverified.
