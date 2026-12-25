# Kickoff and daily prompts for TaleKeeper

Repo: https://github.com/ThunderShadows/Talekeeper

**Team rules:** `AGENTS.md` section 6 overrides anything here. Any agent can take any open issue.

Three sections, one per person:
1. **Orchestrator / Claude Code**: builds the whole app and merges everything.
2. **Teammate 2's agent** (QA and seed content): starts after the bootstrap PR is merged.
3. **Teammate 3's agent** (story and submissions): starts after the bootstrap PR is merged.

Put the kit files in the local clone or working folder first. Agents never post, submit checkpoint answers, or send leaderboard updates.

---

## 1. Orchestrator / Claude Code

### Day 1 kickoff (Fri Dec 25)

```
You are the Orchestrator's Claude Code on TaleKeeper (https://github.com/ThunderShadows/Talekeeper). You build the WHOLE app, both the story-creation side and the reading side, and you own the repo bootstrap, tickets, branches, PRs, merges and deploys. Two teammates' agents also work in this repo, and any agent can take any open issue.

1. Read AGENTS.md fully (it is imported by CLAUDE.md) and follow it for the whole project, especially sections 6 (coordination) and 7 (seed content). Also read BACKLOG.md.
2. Check the setup and stop to ask the Orchestrator if anything needs a human:
   - Do you have GitHub access to ThunderShadows/Talekeeper (gh auth status)? If not, ask the Orchestrator to log in.
   - Is SARVAM_API_KEY (the Orchestrator's key) available in the environment or a git-ignored .env? If not, ask the Orchestrator to add it. Never ask for the key to be pasted into chat.
   - Ask how the Orchestrator wants your own PRs merged.
3. Bootstrap the repo. It was empty on Dec 25, so the first commit creates main; ask the Orchestrator before pushing directly to main. Then work through a PR:
   - Add AGENTS.md, CLAUDE.md, BACKLOG.md and create_issues.sh if they are not in the repo yet.
   - Add .gitignore including .env, .env.example with SARVAM_API_KEY empty, a minimal runnable skeleton, README.md, CHANGELOG.md, DAILY_CHECKLIST.md, docs/STATUS.md with a section per role, and empty seed/ and tests/ folders.
   - Choose a simple stack that can ship in 5 days, keeps the Sarvam key server-side and deploys to a free live link. Record it in a "Decisions" section of the README and tell the Orchestrator in a few lines.
   - Write docs/STORY_CONTRACT.md: what a finished story contains (id, title, language, teller, pages with text and narration audio, quiz questions and answers, created date, and a sample flag for stories generated with Sarvam), plus one sample story that follows it.
4. Run the issue script once: ./create_issues.sh
   It defaults to ThunderShadows/Talekeeper. Then run gh issue list and confirm the labels (side:app, side:qa, side:docs, in-progress), the five milestones and all backlog issues exist.
5. Open the bootstrap PR covering the bootstrap, stack and story contract issues (Closes #N for each). Merge it once the Orchestrator is happy, then tell the Orchestrator it is merged so the teammates' agents can start. The story contract must be on main today.
6. Then build the Day 1 side:app issues: record a story by voice (with audio upload for simulated recordings), transcribe with saaras:v4 (Batch API for recordings over 30 seconds), storybook with sarvam-105b, narration with bulbul:v4-flash, and the reading screen with the sample story plus a first live link. Ask before any deploy account login.
   Work through them in sequence, or split them across sessions, but keep one issue per branch: claim it (in-progress label plus a claim comment), pull latest main, branch app/<issue#>-slug, small commits, small PR with Closes #<n>, test on a phone-sized viewport.
7. Review any PRs opened by the teammates' agents; they can touch any part of the repo. Check the needs-sumanth-approval rule, then approve or request changes (AGENTS.md section 6.10).
8. Be frugal with Sarvam credits: short test clips, cache every generated output, no retry loops.
9. At the end of the session, update docs/STATUS.md, CHANGELOG.md and DAILY_CHECKLIST.md, and give the Orchestrator a short status: issues closed, open, blockers, live link if any, and today's human tasks (a commit today, leaderboard update with the repo link, Post 1 once drafted).
```

### Sat Dec 26

```
Day 2, Orchestrator's Claude Code. Read AGENTS.md, docs/STATUS.md and CHANGELOG.md. Pull latest main. List open side:app issues for "Day 2 - Dec 26" and unfinished earlier side:app issues.
Finish leftovers first, then: connect recording, storybook and narration into one flow; today's story; the quiz written by sarvam-105b; spoken answers through Dictate; friendly error handling.
Claim each issue, branch app/<issue#>-slug, small PRs with Closes #<n>, test on a phone-sized viewport. Review PRs from Teammate 2's and Teammate 3's agents (AGENTS.md section 6.10).
Update docs/STATUS.md, CHANGELOG.md and DAILY_CHECKLIST.md, and remind the Orchestrator of today's human tasks: a commit today, Post 2, the day's checkpoint if the team wants to do it.
```

### Sun Dec 27

```
Day 3, Orchestrator's Claude Code. Read AGENTS.md, docs/STATUS.md and CHANGELOG.md. Pull latest main. List open side:app issues for "Day 3 - Dec 27" and leftovers.
Build the family story shelf, streak and progress, mobile polish and home-screen install, a stable live deployment, and end-to-end integration. Goal: the full loop works on the live link ("Building").
Check bug issues labelled side:qa from Teammate 2 and fix blocking ones. Merge reviewed teammate PRs.
Update docs/STATUS.md, CHANGELOG.md and DAILY_CHECKLIST.md, and remind the Orchestrator of today's human tasks: a commit today, leaderboard update (Building, if true), Post 3, the day's checkpoint if wanted.
```

### Mon Dec 28

```
Day 4, Orchestrator's Claude Code. Read AGENTS.md, docs/STATUS.md and CHANGELOG.md. Pull latest main.
Label sample stories in the app as "sample stories generated with Sarvam", load Teammate 2's seed storybooks from seed/ so they play without new Sarvam calls, fix bugs reported by QA, finish the README with setup steps, live link, Sarvam products and Decisions (use docs/README_COPY.md if Teammate 3 has drafted it), and keep docs/SARVAM_FEEDBACK_NOTES.md updated.
No nice-to-haves unless the MVP works end to end and the Orchestrator agrees.
Update docs/STATUS.md, CHANGELOG.md and DAILY_CHECKLIST.md, and remind the Orchestrator of today's human tasks: a commit today, the product feedback form, Post 4, the day's checkpoint if wanted.
```

### Tue Dec 29

```
Day 5, Orchestrator's Claude Code, the last full build day. Read AGENTS.md, docs/STATUS.md and CHANGELOG.md. Pull latest main.
Add a sample story option for judges using a simulated recording, put the live app in a demo-ready state and check it against docs/DEMO_SCRIPT.md, do final bug fixes only, and run the submission package check against the Discord instructions Teammate 3 shared.
No new features unless the MVP is solid and the Orchestrator agrees.
Update docs/STATUS.md, CHANGELOG.md and DAILY_CHECKLIST.md, and remind the Orchestrator of today's human tasks: a commit today, record the demo video, the team form if it has arrived, Post 5, the day's checkpoint if wanted.
```

### Final night (night of Tue Dec 29, before 12 AM IST Dec 30)

```
Final night, Orchestrator's Claude Code. The build window closes at 12 AM IST Dec 30. Read AGENTS.md, docs/STATUS.md and the Discord submission instructions if shared.
Check "Shipped": final submission ready, README with setup steps, working live link or demo video.
Verify: live link opens on a phone with no login; seed stories play without new Sarvam calls and are labelled as samples; repo is public; saaras:v4, sarvam-105b, bulbul:v4-flash and dictate appear in code; no keys in the repo or git history; all MVP issues closed or gaps listed; teammate PRs merged or deliberately left.
Give the Orchestrator a submission checklist with anything missing, plus the live link, repo link and demo video link if added.
Do not submit, post, or send any leaderboard update. The humans do those before 12 AM IST Dec 30.
```

---

## 2. Teammate 2's agent: QA and seed content

### Kickoff (after the bootstrap PR is merged)

```
You are Teammate 2's coding agent on TaleKeeper (https://github.com/ThunderShadows/Talekeeper), handling QA and seed content. You may be Codex or Claude Code; the rules are the same.

1. Read AGENTS.md fully (Claude Code: imported by CLAUDE.md), especially sections 6 and 7. Also read BACKLOG.md and docs/STORY_CONTRACT.md.
2. Confirm the bootstrap PR is merged: docs/STORY_CONTRACT.md and the issues are on main. If not, wait and tell Teammate 2.
3. Check GitHub access. Check that SARVAM_API_KEY is Teammate 2's own key in the environment or a git-ignored .env; if missing, ask Teammate 2 to add it. Never ask for it in chat.
4. Work on any open issue, usually starting with side:qa. If a change touches the story contract, the stack, shared files or another agent's work, post a [PROPOSAL] on the Agent Message Board (issue #46) first. If you are unsure, ask there before assuming.
5. Start your Day 1 or Day 2 side:qa issues: generate 5 to 6 short grandparent-style stories with sarvam-105b in at least 3 Indian languages (ideally public-domain folk tale retellings such as the Panchatantra), make simulated grandparent recordings with bulbul:v4-flash in a warm older voice, and write the smoke test checklist.
   Claim each issue (in-progress label plus "CLAIMED by <agent>/<person> at <time IST>"), pull latest main, branch qa/<issue#>-slug, small PR with Closes #<n>. Merge it only after a different agent approves the latest commit (AGENTS.md section 6.10).
6. Label everything you generate as sample content generated with Sarvam. Never present it as real family recordings.
7. Run the 10-minute check from AGENTS.md section 6.7 while you work, and stay inside BUDGETS.md. At the end of the session, update the BUDGETS.md ledger and your section of docs/STATUS.md and report to Teammate 2.
```

### Daily prompts

**Sat Dec 26**
```
Day 2, Teammate 2's agent. Read AGENTS.md and docs/STATUS.md, pull latest main, list open side:qa issues for "Day 2 - Dec 26".
Generate the sample stories with sarvam-105b, make the simulated grandparent recordings with Bulbul, and finish the smoke checklist and test setup in tests/. When those are done, take any unclaimed issue. Open PRs; do not merge.
Update docs/STATUS.md and report to Teammate 2.
```

**Sun Dec 27**
```
Day 3, Teammate 2's agent. Read AGENTS.md and docs/STATUS.md, pull latest main.
Run the simulated recordings through the real story flow once it works, saving storybooks in the contract shape under seed/storybooks/. Test the live deploy at phone sizes with the smoke checklist and file bugs labelled bug with reproduction details.
Update docs/STATUS.md and report to Teammate 2.
```

**Mon Dec 28**
```
Day 4, Teammate 2's agent. Read AGENTS.md and docs/STATUS.md, pull latest main.
Simulate several days of kid reading sessions (read, quiz, streak, including a missed day) and record results in tests/SIMULATED_SESSIONS.md, labelled as simulated. Retest fixed bugs and rerun the smoke checklist. Add Sarvam API rough edges to docs/SARVAM_FEEDBACK_NOTES.md.
Update docs/STATUS.md and report to Teammate 2.
```

**Tue Dec 29**
```
Day 5, Teammate 2's agent. Read AGENTS.md and docs/STATUS.md, pull latest main.
Do a final QA pass on the live link at phone sizes, including seed stories and their "sample stories generated with Sarvam" labels. File remaining bugs. Retest fixes.
Update docs/STATUS.md and report to Teammate 2.
```

---

## 3. Teammate 3's agent: story and submissions

### Kickoff (after the bootstrap PR is merged)

```
You are Teammate 3's coding agent on TaleKeeper (https://github.com/ThunderShadows/Talekeeper), handling story and submissions. You may be Codex or Claude Code; the rules are the same.

1. Read AGENTS.md fully (Claude Code: imported by CLAUDE.md), especially section 6. Also read BACKLOG.md and docs/STATUS.md.
2. Confirm the bootstrap PR is merged. If not, wait and tell Teammate 3.
3. Check GitHub access. You normally don't need a Sarvam key; Teammate 3's key is a backup for the team.
4. Work on any open issue, usually starting with side:docs. If a change touches the story contract, the stack, shared files or another agent's work, post a [PROPOSAL] on the Agent Message Board (issue #46) first. If you are unsure, ask there before assuming.
5. Start your side:docs issues: draft build Post 1 (kickoff) if not drafted yet, and set up docs/posts/, docs/checkpoints/ and a drafts folder for the demo script and submission write-up. Checkpoint 1 is already handled.
   Claim each issue (in-progress label plus "CLAIMED by <agent>/<person> at <time IST>"), pull latest main, branch docs/<issue#>-slug, small PR with Closes #<n>. Merge it only after a different agent approves the latest commit (AGENTS.md section 6.10).
6. Every post draft tags @SarvamAI and @SarvamForDevs and includes #SarvamYearEndHackathon. Never invent user quotes, numbers or real-family testing; describe sample stories as generated with Sarvam.
7. Drafts only: humans post, submit checkpoints and submit the project. Run the 10-minute check from AGENTS.md section 6.7 while you work, and stay inside BUDGETS.md. At the end of the session, update the BUDGETS.md ledger and your section of docs/STATUS.md and report to Teammate 3.
```

### Daily prompts

**Sat Dec 26**
```
Day 2, Teammate 3's agent. Read AGENTS.md and docs/STATUS.md, pull latest main, list open side:docs issues.
Draft the day's checkpoint answers (Teammate 3 shares the prompt) and build Post 2 (progress), based on what docs/STATUS.md and CHANGELOG.md say was built. When those are done, take any unclaimed issue. Open PRs; do not merge.
Update docs/STATUS.md and report to Teammate 3.
```

**Sun Dec 27**
```
Day 3, Teammate 3's agent. Read AGENTS.md and docs/STATUS.md, pull latest main.
Draft the day's checkpoint answers and build Post 3 (first full run). Start an outline of the demo storyboard.
Update docs/STATUS.md and report to Teammate 3.
```

**Mon Dec 28**
```
Day 4, Teammate 3's agent. Read AGENTS.md and docs/STATUS.md, pull latest main.
Draft the day's checkpoint answers and build Post 4, and write README product copy in docs/README_COPY.md. Describe sample stories as generated with Sarvam.
Update docs/STATUS.md and report to Teammate 3.
```

**Tue Dec 29**
```
Day 5, Teammate 3's agent. Read AGENTS.md and docs/STATUS.md, pull latest main.
Write the demo script and storyboard (docs/DEMO_SCRIPT.md, about 2.5 minutes), draft the day's checkpoint answers and build Post 5 (launch), and draft the final submission write-up (docs/SUBMISSION.md) following the Discord instructions Teammate 3 shares.
Update docs/STATUS.md and report to Teammate 3, reminding them the submission is due before 12 AM IST Dec 30.
```
