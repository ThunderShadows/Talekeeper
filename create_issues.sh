#!/usr/bin/env bash
# Creates labels, milestones and backlog issues for TaleKeeper (ThunderShadows/Talekeeper).
# Run by the Orchestrator's Claude Code only, once, during the Day 1 bootstrap.
# Safe to re-run: existing labels, milestones and issues (matched by title) are skipped.
#
# Usage:
#   ./create_issues.sh                  # uses OWNER=ThunderShadows REPO_NAME=Talekeeper
#   DRY_RUN=1 ./create_issues.sh        # print what would be created, call nothing
#   OWNER=... REPO_NAME=... ./create_issues.sh   # override the defaults
#
# Requires: gh CLI, logged in (gh auth status), and an existing repo OWNER/REPO_NAME.

set -euo pipefail

OWNER="${OWNER:-ThunderShadows}"
REPO_NAME="${REPO_NAME:-Talekeeper}"
DRY_RUN="${DRY_RUN:-0}"

REPO="$OWNER/$REPO_NAME"

if [[ "$DRY_RUN" != "1" ]]; then
  command -v gh >/dev/null 2>&1 || { echo "gh CLI not found. Install it first." >&2; exit 1; }
  gh auth status >/dev/null 2>&1 || { echo "gh is not logged in. Ask a human to run: gh auth login" >&2; exit 1; }
  gh repo view "$REPO" >/dev/null 2>&1 || { echo "Repo $REPO not found or not accessible." >&2; exit 1; }
fi

run() {
  if [[ "$DRY_RUN" == "1" ]]; then
    printf 'DRY RUN:'
    printf ' %q' "$@"
    printf '\n'
  else
    "$@"
  fi
}

# ---- Labels: name|color|description ----
LABELS=(
  "side:app|1D76DB|Area: app code, deploy, integration"
  "side:qa|0E8A16|Area: seed content, tests, live testing"
  "side:docs|5319E7|Area: checkpoints, posts, demo script, copy"
  "in-progress|FB8C00|Claimed by an agent; see the claim comment"
  "mvp|B60205|Must-have for the end-to-end product"
  "nice-to-have|FBCA04|Only after the MVP works end to end"
  "bug|D93F0B|Something is broken"
  "docs|0075CA|README, changelog, notes, scripts"
  "deploy|006B75|Live link and deployment"
  "human-task|C5DEF5|Needs a human decision or action"
  "board|BFD4F2|Agent Message Board"
  "needs-sumanth-approval|E11D21|Do not merge until Sumanth comments approved"
)

echo "== Labels on $REPO =="
for entry in "${LABELS[@]}"; do
  IFS='|' read -r name color desc <<< "$entry"
  run gh label create "$name" --repo "$REPO" --color "$color" --description "$desc" --force
done

# ---- Milestones: title|due_on|description ----
MILESTONES=(
  'Day 1 - Dec 25|2026-12-25T23:59:00+05:30|Bootstrap, stack decision, story contract, recording, transcription, storybook, narration, reading screen, first live link, Post 1 draft.'
  'Day 2 - Dec 26|2026-12-26T23:59:00+05:30|Connected story-creation flow, daily reading, quiz with 105B and Dictate, error handling.'
  'Day 3 - Dec 27|2026-12-27T23:59:00+05:30|Shelf, streak, end-to-end integration, installable, stable live link. Aim for Building.'
  'Day 4 - Dec 28|2026-12-28T23:59:00+05:30|Sample story labels, seed stories loaded, QA fixes, README, Sarvam feedback notes.'
  'Day 5 - Dec 29|2026-12-29T23:59:00+05:30|Seed stories, judge sample, demo-ready state, final fixes, submission check. Submit before 12 AM IST Dec 30.'
)

echo "== Milestones =="
existing_milestones=""
if [[ "$DRY_RUN" != "1" ]]; then
  existing_milestones="$(gh api --paginate "repos/$REPO/milestones?state=all" --jq '.[].title')"
fi
for entry in "${MILESTONES[@]}"; do
  IFS='|' read -r title due desc <<< "$entry"
  if grep -Fxq -- "$title" <<< "$existing_milestones"; then
    echo "skip milestone: $title"
  else
    run gh api --method POST "repos/$REPO/milestones" -f title="$title" -f due_on="$due" -f description="$desc" --silent
    echo "milestone: $title"
  fi
done

# ---- Issues ----
existing_issues=""
if [[ "$DRY_RUN" != "1" ]]; then
  existing_issues="$(gh issue list --repo "$REPO" --state all --limit 500 --json title --jq '.[].title')"
fi

created=0
skipped=0

create_issue() {
  local title="$1" milestone="$2" labels="$3" body="$4"
  if grep -Fxq -- "$title" <<< "$existing_issues"; then
    echo "skip issue: $title"
    skipped=$((skipped + 1))
    return 0
  fi
  run gh issue create --repo "$REPO" --title "$title" --milestone "$milestone" --label "$labels" --body "$body"
  echo "issue: $title"
  created=$((created + 1))
}

echo "== Issues =="

create_issue 'Bootstrap repo: kit files, secrets hygiene and project skeleton' 'Day 1 - Dec 25' 'side:app,mvp' 'Backlog #1

The public repo ThunderShadows/Talekeeper exists and was empty on Dec 25. Add AGENTS.md, CLAUDE.md, BACKLOG.md and create_issues.sh from the kit. Add .gitignore (including .env), .env.example with SARVAM_API_KEY empty, a minimal runnable skeleton, README.md, CHANGELOG.md, DAILY_CHECKLIST.md, docs/STATUS.md with a section per role, and empty seed/ and tests/ folders. Run create_issues.sh once.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 1 - Dec 25

**Acceptance criteria**
- [ ] Repo is public and contains the kit files.
- [ ] .env is ignored; no key appears in git history.
- [ ] App starts locally with one command documented in the README.
- [ ] CHANGELOG.md, DAILY_CHECKLIST.md and docs/STATUS.md exist.
- [ ] Labels, milestones and backlog issues exist on GitHub.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Choose a simple stack and record the decision' 'Day 1 - Dec 25' 'side:app,docs,mvp' 'Backlog #2

Pick the simplest stack that can ship in 5 days, keep the Sarvam key server-side, and deploy to a free live link. Write a short Decisions note in the README.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 1 - Dec 25

**Acceptance criteria**
- [ ] README has a Decisions section explaining the stack and why.
- [ ] Sarvam calls happen server-side only.
- [ ] The Orchestrator has seen the choice.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Define the story contract' 'Day 1 - Dec 25' 'side:app,mvp' 'Backlog #3

Write docs/STORY_CONTRACT.md: what a finished story contains (id, title, language, teller, pages with text and narration audio, quiz questions and answers, created date, and a sample flag for stories generated with Sarvam). Include one sample story that follows it. Merge on Day 1 so any agent can generate seed data in the right shape.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 1 - Dec 25

**Acceptance criteria**
- [ ] docs/STORY_CONTRACT.md is merged to main on Day 1.
- [ ] A sample story matching the contract is committed.
- [ ] The contract includes the sample flag.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Record a story by voice on a phone' 'Day 1 - Dec 25' 'side:app,mvp' 'Backlog #4

A big record button for grandparents: start, stop, play back, re-record. Handle microphone permission denial kindly. Support recordings longer than 30 seconds, and allow uploading an audio file so simulated recordings can go through the same flow.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 1 - Dec 25

**Acceptance criteria**
- [ ] Works in a mobile browser at phone sizes.
- [ ] Buttons are large and labelled simply.
- [ ] Recording can be played back before submitting.
- [ ] An audio file can be submitted through the same flow.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Transcribe recordings with Saaras v4' 'Day 1 - Dec 25' 'side:app,mvp' 'Backlog #5

Send the recording to Saaras (model saaras:v4). Use REST for clips up to 30 seconds and the Batch API for longer stories. Keep the detected language_code.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 1 - Dec 25

**Acceptance criteria**
- [ ] An Indian-language recording returns a transcript.
- [ ] Recordings longer than 30 seconds work.
- [ ] The literal string saaras:v4 appears in code.
- [ ] Transcript is saved with the story.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Turn the transcript into a kid-friendly storybook with Sarvam 105B' 'Day 1 - Dec 25' 'side:app,mvp' 'Backlog #6

Use sarvam-105b to clean the transcript, simplify for children, add a title and split into short pages. Ask for structured JSON matching the story contract.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 1 - Dec 25

**Acceptance criteria**
- [ ] Output has a title and 3 or more short pages in the story'\''s language.
- [ ] Output follows docs/STORY_CONTRACT.md.
- [ ] The literal string sarvam-105b appears in code.
- [ ] Result is cached.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Narrate each page with Bulbul v4 Flash' 'Day 1 - Dec 25' 'side:app,mvp' 'Backlog #7

Generate narration per page with model bulbul:v4-flash and a warm storytelling voice. Store the audio with the story.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 1 - Dec 25

**Acceptance criteria**
- [ ] Each page has playable audio in the story'\''s language.
- [ ] The literal string bulbul:v4-flash appears in code.
- [ ] Audio is cached and not regenerated on repeat views.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Reading screen with a sample story and first live link' 'Day 1 - Dec 25' 'side:app,mvp,deploy' 'Backlog #8

Storybook reading screen against the sample story: page text, play or pause narration, next and previous page. Get a first deployment on a free live link (ask the Orchestrator before any account login).

**Area:** side:app (any agent can claim this)
**Milestone:** Day 1 - Dec 25

**Acceptance criteria**
- [ ] Sample story can be read and heard page by page on a phone.
- [ ] A live link opens without login.
- [ ] Deployment steps are noted in the README.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Draft build Post 1 (kickoff)' 'Day 1 - Dec 25' 'side:docs' 'Backlog #9

Draft Post 1 announcing TaleKeeper, the Read More Books track and the plan. Include @SarvamAI, @SarvamForDevs and #SarvamYearEndHackathon. Save in docs/posts/. Humans post it.

**Area:** side:docs (any agent can claim this)
**Milestone:** Day 1 - Dec 25

**Acceptance criteria**
- [ ] docs/posts/post-1.md exists with the tags and hashtag.
- [ ] No invented facts or numbers.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Connect recording, storybook and narration into one flow' 'Day 2 - Dec 26' 'side:app,mvp' 'Backlog #10

From the record screen, go through transcription, storybook creation and narration with clear progress states, then show the finished storybook for review before saving.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 2 - Dec 26

**Acceptance criteria**
- [ ] One continuous flow from recording to a saved, narrated storybook.
- [ ] Progress and error states are simple.
- [ ] The teller can re-record or discard.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Daily reading: today'\''s story' 'Day 2 - Dec 26' 'side:app,mvp' 'Backlog #11

Home screen with one Today'\''s story and big buttons. The child listens while following the text. Mark the story read when finished.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 2 - Dec 26

**Acceptance criteria**
- [ ] Today'\''s story is shown on open.
- [ ] Finishing marks it read for today.
- [ ] Works well on a phone.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Remember-it quiz generated with Sarvam 105B' 'Day 2 - Dec 26' 'side:app,mvp' 'Backlog #12

After the story, ask about 3 simple questions. Generate them with sarvam-105b when the story is created and store them. Tap answers supported.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 2 - Dec 26

**Acceptance criteria**
- [ ] Quiz appears after the story.
- [ ] Questions are answerable from the story.
- [ ] Score is shown.
- [ ] Quiz is stored, not regenerated.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Answer quiz questions by voice with Dictate' 'Day 2 - Dec 26' 'side:app,mvp' 'Backlog #13

Let the child answer by speaking. Send the clip to Dictate (POST /v2/dictate) and compare the cleaned text with the expected answer, allowing small variations.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 2 - Dec 26

**Acceptance criteria**
- [ ] A spoken answer is transcribed and marked right or wrong.
- [ ] The word dictate appears in code.
- [ ] Tap answering works as a fallback.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Friendly loading and error handling for Sarvam calls' 'Day 2 - Dec 26' 'side:app,mvp' 'Backlog #14

Handle slow processing, microphone problems, 403, 402 and 429 clearly. Don'\''t retry on 402. Respect Retry-After on 429.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 2 - Dec 26

**Acceptance criteria**
- [ ] Each failure shows a simple message and a retry option where sensible.
- [ ] No infinite retry loops.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Generate 5 to 6 sample stories with Sarvam 105B' 'Day 2 - Dec 26' 'side:qa' 'Backlog #15

Use the Sarvam key assigned in BUDGETS.md. Write 5 to 6 short grandparent-style stories in at least 3 Indian languages, ideally retellings of public-domain folk tales such as the Panchatantra. Save text and metadata in seed/stories/.

**Area:** side:qa (any agent can claim this)
**Milestone:** Day 2 - Dec 26

**Acceptance criteria**
- [ ] 5 to 6 stories saved in seed/stories/.
- [ ] At least 3 Indian languages.
- [ ] Each story notes its source tale and that it was generated with sarvam-105b.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Make simulated grandparent recordings with Bulbul' 'Day 2 - Dec 26' 'side:qa' 'Backlog #16

Read each sample story aloud with bulbul:v4-flash in a warm, older-sounding voice. Save audio in seed/recordings/ with a manifest.

**Area:** side:qa (any agent can claim this)
**Milestone:** Day 2 - Dec 26

**Acceptance criteria**
- [ ] One audio file per sample story in seed/recordings/.
- [ ] Manifest lists file, language and voice.
- [ ] Labelled as simulated recordings generated with Sarvam.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Smoke test checklist and test setup' 'Day 2 - Dec 26' 'side:qa' 'Backlog #17

Write tests/SMOKE_CHECKLIST.md covering the core flow on a mobile viewport, and set up a simple way to run smoke or end-to-end checks against the live link, kept inside tests/.

**Area:** side:qa (any agent can claim this)
**Milestone:** Day 2 - Dec 26

**Acceptance criteria**
- [ ] tests/SMOKE_CHECKLIST.md exists.
- [ ] Checks can run against the live link without changing app code.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Draft Checkpoint 2 answers and build Post 2' 'Day 2 - Dec 26' 'side:docs' 'Backlog #18

Draft answers for the day'\''s checkpoint once its prompt is known (human Teammate 3 shares it), and draft Post 2 (progress). Save in docs/checkpoints/ and docs/posts/.

**Area:** side:docs (any agent can claim this)
**Milestone:** Day 2 - Dec 26

**Acceptance criteria**
- [ ] Drafts exist for the day'\''s checkpoint (if announced) and Post 2.
- [ ] Post includes the tags and hashtag.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Family story shelf' 'Day 3 - Dec 27' 'side:app,mvp' 'Backlog #19

List all saved stories with title, teller and language. Open any story to read or listen again.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 3 - Dec 27

**Acceptance criteria**
- [ ] All saved stories appear on the shelf.
- [ ] Opening a story starts reading with narration.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Streak and progress' 'Day 3 - Dec 27' 'side:app,mvp' 'Backlog #20

Track days read in a row, stories finished and quiz scores. Show the streak on the home screen.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 3 - Dec 27

**Acceptance criteria**
- [ ] Streak increases after a day'\''s reading and resets after a missed day.
- [ ] Progress survives a reload.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'End-to-end integration' 'Day 3 - Dec 27' 'side:app,mvp' 'Backlog #21

A newly recorded story appears on the shelf and can be today'\''s story, with its quiz and streak update.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 3 - Dec 27

**Acceptance criteria**
- [ ] Record, storybook, read, quiz, streak works in one run on the live link.
- [ ] Leaderboard stage Building is reachable.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Mobile polish and installable to home screen' 'Day 3 - Dec 27' 'side:app,mvp' 'Backlog #22

Make the app installable to the phone home screen with name, icon and full-screen display. Check small screens.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 3 - Dec 27

**Acceptance criteria**
- [ ] Browser offers install or Add to home screen.
- [ ] No horizontal scrolling at 360 px width.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Stable live deployment' 'Day 3 - Dec 27' 'side:app,deploy,mvp' 'Backlog #23

Live link redeploys from main and has SARVAM_API_KEY set in the host'\''s secret settings by the Orchestrator.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 3 - Dec 27

**Acceptance criteria**
- [ ] Live link serves latest main.
- [ ] Key is set on the host, not in the repo.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Run simulated recordings through the real story flow' 'Day 3 - Dec 27' 'side:qa' 'Backlog #24

Feed the simulated grandparent recordings through the real record, transcribe, storybook and narration flow. Save the resulting storybooks in the contract shape under seed/storybooks/, and file bugs for failures.

**Area:** side:qa (any agent can claim this)
**Milestone:** Day 3 - Dec 27

**Acceptance criteria**
- [ ] Each simulated recording produces a storybook in the contract shape.
- [ ] Failures are filed as bug issues labelled side:qa.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Test the live deploy on mobile and file bugs' 'Day 3 - Dec 27' 'side:qa,bug' 'Backlog #25

Run the smoke checklist against the live link at phone sizes. File each problem as an issue labelled bug and side:qa with steps, expected and actual result, viewport and commit or link.

**Area:** side:qa (any agent can claim this)
**Milestone:** Day 3 - Dec 27

**Acceptance criteria**
- [ ] Checklist results recorded in tests/.
- [ ] Bugs filed with reproduction details.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Draft Checkpoint 3 answers and build Post 3' 'Day 3 - Dec 27' 'side:docs' 'Backlog #26

Draft the day'\''s checkpoint answers and Post 3 (first full run).

**Area:** side:docs (any agent can claim this)
**Milestone:** Day 3 - Dec 27

**Acceptance criteria**
- [ ] Drafts exist.
- [ ] Post includes the tags and hashtag.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Label sample stories in the app' 'Day 4 - Dec 28' 'side:app,mvp' 'Backlog #27

Show '\''sample stories generated with Sarvam'\'' on stories with the sample flag, on the shelf and story screen.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 4 - Dec 28

**Acceptance criteria**
- [ ] Sample stories are visibly labelled.
- [ ] Real recordings are not labelled as samples.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Load seed storybooks into the app' 'Day 4 - Dec 28' 'side:app,mvp' 'Backlog #28

Make the committed seed storybooks from seed/ appear on the shelf and play without new Sarvam calls.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 4 - Dec 28

**Acceptance criteria**
- [ ] Seed stories show on the live link.
- [ ] No Sarvam calls are made to play them.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Fix bugs reported by QA' 'Day 4 - Dec 28' 'side:app,bug,mvp' 'Backlog #29

Fix open bug issues, blocking ones first, and comment the fix on each.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 4 - Dec 28

**Acceptance criteria**
- [ ] Blocking bugs fixed and verified on the live link.
- [ ] Remaining bugs listed with priority.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'README with setup steps, live link and Sarvam products' 'Day 4 - Dec 28' 'side:app,docs,mvp' 'Backlog #30

README opens with the Read More Books fit. Include what it does, Sarvam products used and where, setup steps, environment variables, how to run, live link, demo video link, Decisions note and team roles. Product copy comes from docs/README_COPY.md.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 4 - Dec 28

**Acceptance criteria**
- [ ] A new person can run it from the README alone.
- [ ] Live link is present.
- [ ] Sarvam products are listed.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Collect Sarvam API feedback notes' 'Day 4 - Dec 28' 'side:app,docs' 'Backlog #31

Keep docs/SARVAM_FEEDBACK_NOTES.md with bugs, rough edges or ideas found while building, for the product feedback form (+10). Any agent may add notes from seed generation and testing.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 4 - Dec 28

**Acceptance criteria**
- [ ] Notes file has specific, detailed items.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Simulate multi-day kid reading sessions' 'Day 4 - Dec 28' 'side:qa' 'Backlog #32

Run the daily read, quiz (tap and spoken via Dictate where possible) and streak flow across several simulated days, including a missed day. Record results in tests/SIMULATED_SESSIONS.md, labelled as simulated.

**Area:** side:qa (any agent can claim this)
**Milestone:** Day 4 - Dec 28

**Acceptance criteria**
- [ ] Several simulated days recorded.
- [ ] Streak increase and reset observed.
- [ ] Results labelled as simulated.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Retest fixes and regression check on the live link' 'Day 4 - Dec 28' 'side:qa,bug' 'Backlog #33

Retest fixed bugs, rerun the smoke checklist, and close or comment on verified fixes.

**Area:** side:qa (any agent can claim this)
**Milestone:** Day 4 - Dec 28

**Acceptance criteria**
- [ ] Each fixed bug retested.
- [ ] Results recorded.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Draft Checkpoint 4 answers, build Post 4 and README product copy' 'Day 4 - Dec 28' 'side:docs' 'Backlog #34

Draft the day'\''s checkpoint answers, Post 4, and product copy for the README (saved in docs/README_COPY.md for the Orchestrator to use).

**Area:** side:docs (any agent can claim this)
**Milestone:** Day 4 - Dec 28

**Acceptance criteria**
- [ ] Drafts exist.
- [ ] docs/README_COPY.md exists.
- [ ] Sample stories described honestly.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Sample story option for judges' 'Day 5 - Dec 29' 'side:app,mvp' 'Backlog #35

Let a judge who can'\''t record see the story-creation result using a simulated recording from seed/recordings/.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] A judge can see a finished storybook without recording.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Demo-ready state' 'Day 5 - Dec 29' 'side:app,mvp' 'Backlog #36

Put the live app in a clean state: seed stories present and labelled, no test junk. Check it against the demo script in docs/.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] Live link is clean.
- [ ] Demo script steps work on the live link.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Bug buffer and final fixes' 'Day 5 - Dec 29' 'side:app,bug' 'Backlog #37

Reserve time for last fixes. Only fix; no new features.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] No known blocking bugs on the live link.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Submission package check' 'Day 5 - Dec 29' 'side:app,docs,human-task' 'Backlog #38

Check everything Shipped needs: final submission, README with setup steps, working link or demo video. Compare with the Discord submission instructions shared by Teammate 3 and list gaps.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] Checklist complete or gaps listed.
- [ ] Humans reminded to submit before 12 AM IST Dec 30.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Final QA pass on the live link' 'Day 5 - Dec 29' 'side:qa,bug' 'Backlog #39

Full smoke checklist on the live link at phone sizes, including seed stories and labels. File any remaining bugs.

**Area:** side:qa (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] Final QA results recorded in tests/.
- [ ] Remaining bugs filed.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Demo script and storyboard (about 2.5 minutes)' 'Day 5 - Dec 29' 'side:docs' 'Backlog #40

Write docs/DEMO_SCRIPT.md with timings: hook, simulated grandparent recording through the flow, storybook and narration, child reads and answers the quiz, streak and shelf, sample stories labelled, closing card.

**Area:** side:docs (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] Script with timings exists.
- [ ] Sample content described as generated with Sarvam.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Draft Checkpoint 5 answers, build Post 5 and final submission write-up' 'Day 5 - Dec 29' 'side:docs,human-task' 'Backlog #41

Draft the day'\''s checkpoint answers, Post 5 (launch), and the final submission write-up in docs/SUBMISSION.md, following the Discord instructions.

**Area:** side:docs (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] Drafts exist.
- [ ] Submission write-up matches the Discord instructions if known.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Language switch with Mayura or Sarvam-Translate' 'Day 5 - Dec 29' 'side:app,nice-to-have' 'Backlog #42

Read the same story in another Indian language. Translate pages, then narrate. Cache results.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] Story can switch to a second language.
- [ ] Only if the MVP is solid.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Share a story link on WhatsApp' 'Day 5 - Dec 29' 'side:app,nice-to-have' 'Backlog #43

Share button that sends a link to a story.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] Shared link opens the story on a phone.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Story from a photographed book page with Document AI' 'Day 5 - Dec 29' 'side:app,nice-to-have' 'Backlog #44

Photograph a children'\''s book page, read it with Document AI, and turn it into a narrated story.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] A clear photo becomes a narrated story.
- [ ] Only if the MVP is solid.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

create_issue 'Narration in the grandparent'\''s voice (voice cloning, consent required)' 'Day 5 - Dec 29' 'side:app,nice-to-have,human-task' 'Backlog #45

Optional: narrate in a grandparent'\''s own voice with instant voice cloning. Requires clear consent and human approval first.

**Area:** side:app (any agent can claim this)
**Milestone:** Day 5 - Dec 29

**Acceptance criteria**
- [ ] Humans approved and consent recorded.
- [ ] Cloned narration can be turned off.

_Follow AGENTS.md: any agent can take this. Claim it first (in-progress label plus a CLAIMED comment), branch app/<n>-slug, qa/<n>-slug or docs/<n>-slug, small PR with Closes #N. The Orchestrator merges._'

echo "Done. Created: $created, skipped (already existed): $skipped"
