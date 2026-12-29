# Final submission write-up

**Draft, true of the live site on 29 December 2026.** The submission instructions aren't out yet. When they are, fit this to them and work through the list at the end. A person submits it, before 12 AM IST on 30 December.

## At a glance

| | |
|---|---|
| Project | TaleKeeper: family stories, told by voice and read every day |
| Track | Read More Books |
| Live link | https://talekeeper-theta.vercel.app (works on a phone, no login) |
| Code | https://github.com/ThunderShadows/Talekeeper |
| Demo video | _add the link_. The [52-second trailer](https://talekeeper-theta.vercel.app/talekeeper-trailer.mp4) is live |
| Sarvam products | Saaras, Sarvam 105B, Bulbul, Mayura, Sarvam Translate, Dictate |
| Team | _add the team name_: Sumanth, anshu2k24 and gourav-banerjee7 |

## The problem

Many family stories are only ever told aloud, often by grandparents who don't type or don't read English. When nobody writes them down, children can't return to them. Children also need a reason to open a book every day, and stories about their own family are a good one.

## What we built

A grandparent presses one big button and tells a story in their own language. About a minute later it is a children's book, with short pages, a narrator's voice and a quiz. The family checks it, says who told it, and saves it.

The child gets one story to read each day. The words are on screen while the page is read aloud, and the sentence being read is highlighted. Two questions help them remember the story. They can answer by tapping or speaking, and answers earn stars. A streak grows with every day of reading. Saved books collect on a family shelf that can be shared on WhatsApp. A parent can also ask a grandparent for a story on WhatsApp, with a link that opens a simple recorder.

## How it helps people read more and remember it

- **Read more:** there is always one story for today. Unread family stories come before unread samples. The streak rewards coming back.
- **Remember it:** two questions come straight after the story. Each one checks an event, a detail or a feeling. A wrong answer shows the right one. A right answer earns 2 stars and a try earns 1, so trying always counts. At 6 stars, the child picks tomorrow's story.
- **Easy for grandparents:** one button and their own voice. The main screens come in English and the 22 scheduled Indian languages, one at a time, each in its own script.

## How we use Sarvam

| Product | What it does | What we learned |
|---|---|---|
| Saaras `saaras:v4` | Writes down the story and detects the language. It also hears spoken quiz answers. Longer recordings use the Batch API | It found the right language in all 8 simulated recordings, in 7 languages |
| Sarvam 105B `sarvam-105b` | Turns the words into 3 to 8 short pages and a quiz | It sometimes marked the wrong quiz answer when it chose the order, so our code places the answers |
| Bulbul `bulbul:v4-flash` | Reads each page aloud, with a voice chosen for the language | Making one page at a time means a failed page can be retried without paying for the others |
| Dictate `dictate-v1-2026-11-05` | Hears a child's spoken quiz answer if Saaras fails | Both it and Saaras heard pure silence as "yes", so the app skips clips it detects as silent |
| Mayura `mayura:v1` | Translates a finished story between the 11 languages it knows | It got short quiz answers wrong without the story around them, so Sarvam 105B translates the quiz. It also checks each translated page against the original |
| Sarvam Translate `sarvam-translate:v1` | Translates whenever a story is told in, or wanted in, one of the other 12 languages | Whole pages made it invent things, so we send one sentence at a time. If Mayura knows the story's language, we start from its English version, because starting from Hindi changed the meaning |

Finished steps are saved and reused, so trying again after a failure doesn't pay for them a second time. More notes are in [SARVAM_FEEDBACK_NOTES.md](SARVAM_FEEDBACK_NOTES.md).

## How we know it works

- **The full loop passed on the live link** in one run, from recording to streak. The book was ready 79 seconds after saving ([results](../tests/LIVE_FULL_RUN.md)). This used a simulated recording.
- **Sumanth recorded a Kannada story on a real phone,** a OnePlus Nord with Chrome, and it worked from start to finish.
- **Six simulated reading days,** including a missed day, gave the right streaks and stars, on the live link too ([results](../tests/SIMULATED_SESSIONS.md)).
- **A spoken answer was marked right on the live link** on 26 December. This used a simulated voice.
- **A different AI agent reviews each change** before it merges. This has been the rule since the first day's work, after the app's first pieces were in.

## What is simulated

- The eleven sample stories are labelled "Sample story" in the app. They are not real family recordings.
- The first five were written with Sarvam. The six new ones started from scripts drafted with another AI tool. Sarvam read all of them aloud, turned the recordings into books and narrated them, and we corrected some pages by hand. The pictures are AI-generated.
- Translations are automatic and labelled that way in the app. They may have mistakes.
- The app's own words in 20 of the 23 languages were written by Sarvam 105B. No native speaker has checked them. Parents using one of these languages also see the consent text in English.
- We have **not** tested with real grandparents or children, and we claim no users or reading results.

## Known limits

- Stories are read aloud in 11 languages. The other 12 are text only, because Bulbul has no voice for them yet.
- The privacy page is in English only.
- At most 10 new translations a day are made for everyone together. Saved ones always open.
- The streak, stars and shelf stay on one phone. Clearing the browser removes them, unless a parent has signed in with Google and saved the child's reading. The shelf is never saved online.
- Anyone with a story's link can open it.
- New stories are limited to 30 a day in total and 10 a day per phone. Spoken answers are limited to 400 a day.
- We haven't tested on a real iPhone. The main steps work in Safari's engine on a Mac ([results](../tests/SAFARI.md)).

## What we would do next

1. Test with real families, and check stories in more languages with people who read them.
2. Let a family keep its shelf across phones.
3. Have people who read each language check the automatic translations.

## Package check, 28 December

Checked on `main` at 1e5d785, after #225 (#38). Repeat it if the app changes again.

| Check | Result |
|---|---|
| README setup from a fresh copy, without a key, on Node 20.19 | Works. All 25 smoke checks, the types, the build and the story check pass |
| Live link | Opens without a login. All 25 smoke checks and the six simulated reading days pass |
| Known security problems in packages | None found by `npm install` |
| Links in the README and docs | All open |
| Keys in the files or git history, all branches | No secret keys found. The Firebase web key in `lib/account.ts` is public by design |

**Still missing**
- The submission instructions from Discord, so the format and length can't be checked.
- The demo video, if the instructions ask for more than the 52-second trailer.
- The team name.
- A short description on the GitHub repo page.
- A licence. Without one, others can't legally reuse the code. This is the team's choice.

## Before submitting

- [ ] Read the instructions on Discord, and match the format and length they ask for.
- [ ] Add the demo video link and the team name.
- [ ] Run the smoke test on the live link, and open it on a phone.
- [ ] Update "Known limits" if an iPhone has been tested.
- [ ] Check every number above against its linked results.
- [ ] Check the README's setup steps still work from a fresh copy.
- [ ] Make sure nothing private is in the video, repo or form.
