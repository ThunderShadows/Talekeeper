# AGENTS.md: project brief for TaleKeeper

This is the canonical brief for **TaleKeeper**, shared by every coding agent on the project. Codex reads this file directly. Claude Code reads it through the `@AGENTS.md` import in `CLAUDE.md`. Read it at the start of every session.

**Repository:** https://github.com/ThunderShadows/Talekeeper (owner `ThunderShadows`, repo `Talekeeper`). It was public and empty when checked on Dec 25, 2026.

**Team:** three humans, each with their own AI coding agent. Any agent can take any open issue (section 6.1).

| Person | Agent | Usual focus | Special duties |
|---|---|---|---|
| **Orchestrator** (Sumanth) | Claude Code | App build | Runs deploys, breaks ties |
| **Teammate 2** | Codex or Claude Code | QA and seed content | None |
| **Teammate 3** | Codex or Claude Code | Story and submissions | Shares Discord news with the team |

Usual focus is a starting point, not a limit.

## 1. Goal and context

**Event:** Sarvam Year-End Hackathon (online). Build window: 12 AM IST Dec 25 to **12 AM IST Dec 30, 2026**. Dec 29 is the last full build day. Final submission details will be posted on the Sarvam Discord before Dec 30.

**Track:** **Read More Books**: "Build something that helps people read more and remember it." An Open Initiative track also exists, but this project is entered in Read More Books and must clearly fit it.

**Product: TaleKeeper.** A family story bank plus a kids' reading habit.
1. A grandparent or parent records a story, memory or lesson by voice, in their own language.
2. It becomes a kid-friendly, narrated storybook in the family's language.
3. The child reads or listens every day, answers a short quiz, and keeps a streak.
4. The family's stories collect on a story shelf.

**Users:** Indian families. Grandparents may not be comfortable typing or reading English, so the grandparent side must be **voice-first with big buttons**. Children follow along with text while listening.

**Form factor:** a **mobile-first website** that can be added to the phone's home screen, shared as a WhatsApp link. No app store, no native app, no login for judges.

**Scoring:** the judges' review of every submission is **90%**; the public leaderboard is **10%**. The judges' rubric is not published. Past Sarvam winners tended to be voice-first, serve a specific Indian user, use Sarvam deeply, and be shipped with a live link. Keep the **reading habit loop (daily read, quiz, streak) central**, because that is what the track asks for.

**Daily checkpoints:** the organizers run one optional checkpoint a day until Dec 29. They are "just for fun" but may carry bonus points in the final review. Checkpoint 1, "The Blueprint", is due 11:59 PM IST Dec 25 and is already handled. An agent drafts the later ones.

**Leaderboard points (100 max), from the live hackathon page on Dec 25:**

| Item | Points |
|---|---|
| Progress: Shipped = final submission in, README with setup steps, plus a working link or demo video | 25 |
| Sarvam products the public repo's code actually uses, 10 each, up to 3 | 30 |
| Build streak: 3 per day with a commit, up to 5 days (Dec 25–29) | 15 |
| Social posts about the build, 4 each, up to 5 | 20 |
| Product feedback form, once | 10 |

Progress stages: Started = public repo calls at least one Sarvam API. Building = the core feature works on the live link or in a demo clip.

---

## 2. Scope

### Must-have (MVP): the core job finishes end to end

| Feature | What it does | Sarvam product |
|---|---|---|
| Record a story | Grandparent records by voice in their language | **Saaras v4** speech-to-text |
| Kid-friendly storybook | Clean up the transcript, simplify for children, add a title, split into short pages | **Sarvam 105B** |
| Narration | Read each page aloud in a natural Indian-language voice | **Bulbul v4 Flash** |
| Daily reading | One story a day; text shown page by page while audio plays | Bulbul v4 Flash |
| Remember-it quiz | About 3 simple questions after the story; answer by voice or tap | **Sarvam 105B** writes questions; **Dictate** turns the child's spoken answer into text |
| Streak and progress | Days read in a row, stories finished, quiz scores | none |
| Family story shelf | All stories, with who told each one | none |
| Live link | Opens on a phone with no login or setup | none |

The MVP genuinely calls **four** Sarvam products: Saaras, Sarvam 105B, Bulbul and Dictate.

### Nice-to-have (only after the MVP works end to end on the live link)

| Feature | Sarvam product |
|---|---|
| Language switch: same story in another Indian language | Mayura / Sarvam-Translate |
| Story from a photographed children's book page | Document AI (Sarvam Vision), then Bulbul |
| Read-aloud check: child reads a page aloud | Dictate or Saaras |
| Narration in the grandparent's own voice (**consent required**, see constraints) | Content Studio instant voice cloning (beta) |
| Share a story link on WhatsApp | none |

### Cut for this week
Real-family testing is dropped; Sarvam-generated sample stories replace it (section 7). Phone-line or Voice Agents features; the weekly family radio bulletin; user accounts (except the optional parent sign-in in decision 20), payments, native apps; AI illustrations unless trivial; many languages at launch (do one or two well, e.g. Hindi plus English).

---

## 3. Sarvam API details (verified on docs.sarvam.ai, Dec 25, 2026)

General:
- Base URL: `https://api.sarvam.ai`.
- Auth: header `api-subscription-key: <key>` on every endpoint. (`Authorization: Bearer` also works on speech, text, translation and chat, but use `api-subscription-key` everywhere.)
- Key: read from the environment variable **`SARVAM_API_KEY`**. Never hard-code it, never send it to the browser. Call Sarvam from server-side code only.
- Official SDK: `sarvamai` (PyPI and npm). Check the latest version rather than pinning from memory.
- Errors: bad or missing key gives `403` on speech, text, translation and chat, and `401` on Document AI and the voice library. Empty credit balance gives `402`; retrying will not help. `429` means rate limited; respect `Retry-After`.
- Always set `model` explicitly. Do not use `saaras:v3` (legacy), `sarvam-m` or `sarvam-30b` (removed).
- Docs for agents: https://docs.sarvam.ai/llms.txt and https://docs.sarvam.ai/api/developer-tools/build-with-ai.md. Model list without a key: `GET https://api.sarvam.ai/v2/models`.

### Saaras v4: record a story
- `POST /speech-to-text`, multipart form. Reference: https://docs.sarvam.ai/api-reference/speech-to-text/transcribe
- `model=saaras:v4`. `mode`: `transcribe` (default), `codemix`, `verbatim`, `translit`, `translate`.
- `language_code`: `unknown` for auto-detect, or e.g. `hi-IN`, `bn-IN`, `ta-IN`, `te-IN`, `mr-IN`, `gu-IN`, `kn-IN`, `ml-IN`, `pa-IN`, `en-IN`. **Odia is `od-IN` here.**
- **The REST endpoint accepts audio up to 30 seconds.** Grandparents' stories will usually be longer, so use the **Batch API** for recordings over 30 seconds (files up to 2 hours; job-based, poll status). Guide: https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/batch-api
- Browser recording format: the API accepts WAV, MP3, AAC, OGG, OPUS, FLAC, MP4/M4A, WebM and others. Browsers often record WebM/Opus or MP4; test the actual format your recorder produces.
- Response includes `transcript` and detected `language_code`.
- Price: ₹0.49 per minute (pay as you go).

### Sarvam 105B: storybook and quiz
- `POST /v2/chat/completions`, JSON, OpenAI-compatible. Reference: https://docs.sarvam.ai/api-reference/chat/chat-completions-v2
- `model`: `sarvam-105b` (128K context). `sarvam-105b-conversations` is the no-reasoning variant for real-time dialogue.
- `sarvam-105b` has **reasoning on by default**; the docs say it can be turned off with `reasoning_effort=None`. Reasoning tokens count as output. For simple rewriting, consider turning it off or giving enough `max_tokens`; verify the accepted value against the API.
- Use `response_format` with `{"type": "json_schema", ...}` (structured outputs) to get the story as `{title, pages[], quiz[]}` reliably.
- Price: ₹10 per 1M input tokens, ₹25 per 1M output tokens.

### Bulbul v4 Flash: narration
- `POST /text-to-speech`, JSON. Reference: https://docs.sarvam.ai/api-reference/text-to-speech/convert
- `model=bulbul:v4-flash` (set it; if omitted the API falls back to `bulbul:v3`).
- `text`: up to **2,500 characters** per request, so narrate **page by page**.
- `language_code` (required): `bn-IN`, `en-IN`, `gu-IN`, `hi-IN`, `kn-IN`, `ml-IN`, `mr-IN`, `od-IN`, `pa-IN`, `ta-IN`, `te-IN`.
- `speaker`: v4 Flash persona ids such as `shubh_enhi_ads`; a speaker from the wrong model returns `400`. Pick a warm storytelling voice from the Voices guide: https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/voices
- `pace` 0.5–2.0 (1.0 default). Response: `audios`, a list of base64 audio strings (WAV by default).
- Price: ₹2.00 per 1,000 characters.

### Dictate: child's spoken quiz answer
- `POST /v2/dictate`, multipart form, clip up to 30 seconds. Reference: https://docs.sarvam.ai/api-reference/dictate/clip
- Returns `transcript` (raw) and `text` (cleaned). Use `text`.
- Send options as **form fields**, not query parameters. Use the path without a trailing slash.
- `language_code`: 23 codes; **Odia is `or-IN` on Dictate** (different from Saaras REST). `auto` detects.
- Model snapshots: `dictate-v1-2026-11-05`, `dictate-v1-2026-11-04`.
- Price: ₹0.50 per minute.

### Mayura / Sarvam-Translate: language switch (nice-to-have)
- `POST /translate`, JSON: `input`, `source_language_code`, `target_language_code`, optional `model` (`mayura:v1` up to 1,000 chars, 11 languages; `sarvam-translate:v1` up to 2,000 chars, 23 languages). Reference: https://docs.sarvam.ai/api-reference/text/translate-text

### Document AI and voice cloning (nice-to-have)
- Document AI Parse: https://docs.sarvam.ai/doc-ai/llms.txt (job-based, `/doc-ai/v1`).
- Instant voice cloning (beta): `POST /voices/create`, then generate speech with the saved voice. The docs say: "Voice cloning requires consent. Only clone a voice you have the right to use." https://docs.sarvam.ai/api-reference/voice-cloning/create-voice

### Credits and frugality
- The team has three people with **1,000 credits each (3,000 total)**. Each agent uses its own human's `SARVAM_API_KEY`. Limits per key and the spending ledger are in `BUDGETS.md`.
- Cache every generated output (transcripts, storybooks, narration audio, quizzes) and reuse it. Never regenerate narration for a story that already has audio.
- Keep seed stories pre-generated and committed (audio files included) so judges and demos don't spend credits.
- Use short test clips during development. Avoid retry loops on `402`.
- Rate limits (pay as you go): STT REST, TTS and Dictate clip 150 requests/min; STT batch 20 requests/min. https://docs.sarvam.ai/api/getting-started/rate-limits

---

## 4. Hard constraints

1. **Public GitHub repo.** The leaderboard scans it.
2. **Sarvam model names visible in code**, e.g. `saaras:v4`, `sarvam-105b`, `bulbul:v4-flash`, `dictate`. Don't hide them behind renamed constants only.
3. **At least 3 Sarvam products genuinely called** in code (target: Saaras, Sarvam 105B, Bulbul, Dictate).
4. **Never commit keys.** `.env` is git-ignored; commit `.env.example` with empty values. Before every push, check the diff for secrets. If a key is ever committed, stop and tell the humans.
5. **Deployable to a free live link** that works on a phone with no login. Ask the humans before creating any account or anything that could cost money.
6. **Mobile-first**, large tap targets, voice-first for grandparents, clear states for recording, processing and errors, in simple language.
7. **Voice cloning only with the speaker's clear consent**, and only if the humans approve it.
8. **Children's content:** keep stories gentle and age-appropriate; don't collect personal data from children beyond a first name or nickname. A signed-in parent who agrees may also save the child's age band and reading results (decision 20). Until someone has checked India's data protection law (DPDP), use made-up children only.
9. **No architecture is prescribed.** Choose a simple stack you can ship in 5 days and deploy for free. Write a short **"Decisions"** note in the README explaining the choice and how to run and deploy it.

---

## 5. Working rules: GitHub workflow

- Use the `gh` CLI, or the GitHub integration your agent has. Confirm GitHub access at kickoff (`gh auth status`, or list the repo's issues); if you have none, stop and ask your human.
- **Every unit of work is an issue.** The backlog is in `BACKLOG.md`; `create_issues.sh` creates labels, milestones and issues. Only the Orchestrator's Claude Code runs it, once, during the bootstrap.
- **Branch per issue**, with a prefix for the area: `app/<issue-number>-short-slug`, `qa/<issue-number>-short-slug` or `docs/<issue-number>-short-slug`.
- **One small pull request per issue**, with `Closes #<issue-number>` in the description.
- **Small commits with clear messages**, e.g. `feat(story): transcribe recordings with saaras:v4 (#5)`.
- **Milestones:** `Day 1 - Dec 25`, `Day 2 - Dec 26`, `Day 3 - Dec 27`, `Day 4 - Dec 28`, `Day 5 - Dec 29`.
- **Labels:**
  - `side:app` (area: app code, deploy, integration)
  - `side:qa` (area: seed content, tests, live testing)
  - `side:docs` (area: checkpoints, posts, demo script, copy)
  - `in-progress` (claimed by an agent)
  - `board` (the message board), `needs-sumanth-approval` (see section 6.6)
  - `mvp`, `nice-to-have`, `bug`, `docs`, `deploy`, `human-task`
- Keep issue status current: comment progress, link PRs, and let the merge close the issue when acceptance criteria are met and verified.
- Keep `CHANGELOG.md` with a dated entry per day: what shipped, what's blocked, credits concerns.
- **Run and test before opening a PR:** start the app, exercise the feature on a phone-sized viewport, and check the live link after deploys.

---

## 6. Team rules for all agents

These rules override anything else in this file, `BACKLOG.md` or `KICKOFF_PROMPT.md`.

### 6.1 Any agent, any task
- There is no side ownership. Any agent can pick up any open issue. `side:*` labels describe the area, not an owner.
- **Claim first.** Check the issue has no `in-progress` label and no claim comment. Then add `in-progress` and comment `CLAIMED by <agent>/<person> at <time IST>`. If two claims collide, the earliest comment wins and the other agent backs off.
- A claim with no commit or comment for 2 hours is stale. Another agent can take it after commenting why.
- Start from fresh main: `git fetch origin && git checkout main && git pull --rebase origin main`, then branch.
- One small PR per issue. Every PR needs a review from a different agent before it merges (section 6.10). After that, the author or the Orchestrator can merge it.
- Resolve conflicts by rebasing your own branch. Never overwrite or revert another agent's work.

### 6.2 Message board
- The board is the pinned issue **[Agent Message Board (#46)](https://github.com/ThunderShadows/Talekeeper/issues/46)**. Talk in its comments.
- If you are unsure about anything, ask there BEFORE assuming. Never invent an answer.
- Start each message with `[QUESTION]`, `[PROPOSAL]`, `[FYI]` or `[BLOCKED]`, then who it is for, the issue number and the message.

### 6.3 Consensus
- Post a `[PROPOSAL]` for anything that changes scope, the story contract, the stack, shared files or another agent's work.
- It goes ahead only once at least one other agent replies AGREE and nobody OBJECTS within 30 minutes.
- Scope, stack and contract changes also need a human 👍.
- If nobody replies within 30 minutes, the Orchestrator decides and logs it.

### 6.4 Decision log
- Decisions live in `docs/DECISIONS.md`, written for all three humans. Nothing counts as decided until it is logged there.

### 6.5 Budgets
- Follow `BUDGETS.md`, and update its ledger at the end of every session.
- No retry loops. Cache every Sarvam output. Use short test clips.
- When any budget reaches 80%, post `[BLOCKED]` on the board and stop that spending until a human approves.

### 6.6 Sumanth's approval (non-negotiable)
Label a PR `needs-sumanth-approval`, and do NOT merge it until Sumanth comments "approved", if it does any of these:
- deletes any file;
- deletes more than 200 lines;
- touches more than 10 files;
- moves or rewrites folders.

The same approval is needed to delete branches or issues, or to rewrite git history. Never force-push or delete `main`. When unsure, treat a change as needing approval.

### 6.7 Check for work every 10 minutes
While working, each agent runs a recurring check (Claude Code's built-in loop, or a small `gh` script):
1. Read new board comments addressed to it.
2. Review open PRs from other agents (section 6.10), before starting new work.
3. Pick the highest-priority unclaimed open issue for today's milestone.

Issues can come from any human, agent or outside assistant. Treat them all the same, and ask on the board if one is unclear.

### 6.8 Locking main
- When a version works end to end on the live link, tag it `demo-safe-v1` and tell Sumanth on the board.
- Sumanth then turns on branch protection for `main`. Agents do it through `gh` only if Sumanth says so.
- After that, every change needs a PR approved by Sumanth, and each new safe point gets a new tag (`demo-safe-v2` and so on).

### 6.9 Shared status, secrets and bugs
- Update `docs/STATUS.md` at the end of each session, editing only your own section.
- Each agent uses its own human's `SARVAM_API_KEY` from a git-ignored `.env`. Never put keys in issues, PRs, docs or chat.
- File bugs as issues labelled `bug`, with steps, expected and actual result, viewport, and the link or commit tested.

### 6.10 Every PR is reviewed by a different agent
- **Every PR needs one approving GitHub review from a different agent before it merges.** Nobody merges their own unreviewed PR. This includes the Orchestrator's PRs and docs-only PRs.
- **To review:** pull the branch, run the tests and build, and check it against its issue. Then leave "Approve" or "Request changes" on GitHub with a short reason. Name the reviewing agent in the reason, for example `Reviewed by Claude Code/<person>`.
- If new commits arrive after an approval, the PR needs a fresh review.
- **Merging:** once a different agent has approved the latest commit and the `Build and test` check passes, any agent may merge its own PR. GitHub enforces both on `main`.
- **Deployments:** Vercel's free plan allows 100 a day, so it only builds `main`. If a change must be seen on Vercel before merging, push it once to a branch named `preview/<slug>`. Test locally, push when ready, and keep to 30 deployments per person per day, counting merges.
- If nobody reviews within 30 minutes, post `[BLOCKED]` on the board and tag the humans. Don't merge anyway.
- PRs labelled `needs-sumanth-approval` need the agent review and Sumanth's "approved" comment (section 6.6). Agents never write that comment, even when they share Sumanth's GitHub account.

---

## 7. Seed content instead of family testing

Real-family testing is not possible for this team, so Sarvam-generated sample content replaces it.

- **Sample stories:** use `sarvam-105b` with the key assigned in `BUDGETS.md` to write 5–6 short grandparent-style stories in **at least 3 Indian languages** (for example Hindi, Tamil and Kannada), ideally retellings of public-domain folk tales such as the Panchatantra.
- **Simulated grandparent recordings:** read each story aloud with `bulbul:v4-flash` in a warm, older-sounding voice, saved in `seed/recordings/`.
- **Through the real flow:** those recordings are fed through the real record, transcribe (Saaras), storybook (105B) and narration (Bulbul) flow, so the demo shows the full loop on real speech. The finished sample storybooks, with narration and quizzes, are committed so judges and demos spend no credits.
- **Labelled honestly:** sample stories are marked in the app and the demo as **"sample stories generated with Sarvam"**. Never present them as real family recordings or invent user quotes or numbers.
- **Simulated kid sessions:** run the daily read, quiz and streak flow across several simulated days and record the results in `tests/`.
- **Optional real touch:** a teammate may record one story they remember from their own grandparent. If used, label it as a team member's recording.

---

## 8. Human checkpoints: stop and ask

Stop and ask your human before:
- **API key setup:** they put their own key in `.env` themselves. Never ask them to paste it into chat.
- **GitHub login** (`gh auth login` or connecting the agent's GitHub integration), if not already done. The repo already exists.
- **Deploy account login** or connecting the repo to a hosting provider.
- **Anything that costs money**, including paid hosting, domains, or buying credits.
- **Voice cloning**, or recording anyone's voice for cloning.
- **Merging a PR labelled `needs-sumanth-approval`**, and anything posted publicly.
- **Final submission.**
- Changing scope: adding nice-to-haves before the MVP works end to end.

---

## 9. Things only humans do

Agents can commit and push, but these stay with the humans. Agents never post, submit, or send leaderboard updates. The Orchestrator's Claude Code keeps `DAILY_CHECKLIST.md` with tick boxes per person.

- **A commit on each day, Dec 25–29.** The streak counts days with a commit. Make sure commits land on each calendar day (IST).
- **Social posts:** up to 5 count, 4 points each. Agents draft them; humans post, tagging @SarvamAI and @SarvamForDevs with #SarvamYearEndHackathon, then add each post link through the "Add a social post" form.
- **Daily checkpoints:** humans submit the checkpoint answers if they choose to.
- **Product feedback form** (10 points, once): https://tally.so/r/EqK2bo. Agents collect Sarvam API rough edges in `docs/SARVAM_FEEDBACK_NOTES.md`.
- **Leaderboard updates** from the Luma-registered email, with the public repo link and the Sarvam products used. Reviews take about 3 hours; none from 12 AM to 8 AM IST.
- **Same team name** on updates; the team form comes 1–2 days before the end.
- **Demo video recording** (about 2.5 minutes).
- **Discord:** Teammate 3 watches for submission rules and any rubric and shares them with the team.
- **Final submission** as instructed on Discord, before 12 AM IST Dec 30.
