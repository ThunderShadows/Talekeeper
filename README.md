# TaleKeeper

**TaleKeeper helps children read more and remember it, using their own family's stories.** A grandparent tells a story aloud in their own language. It becomes a narrated storybook that a child reads each day, with a short quiz and a streak.

**Try it:** https://talekeeper-theta.vercel.app. It works on a phone, with no login.

Built for the Sarvam Year-End Hackathon, **Read More Books** track.

## Why it fits Read More Books

- **Read more:** there is one story to read each day, and a streak that grows with every day of reading.
- **Remember it:** three easy questions follow each story, and each story keeps its best score.
- **Books worth opening:** the stories come from the child's own family, in the family's language.

## How it works

1. **Tell a story.** A grandparent presses one big button and talks, for up to 10 minutes. There is nothing to type but a name.
2. **Check the book.** The app writes the story down, turns it into 3 to 8 short pages with a quiz, and reads each page aloud. The family looks it over before saving.
3. **Read every day.** The child reads along while the page is read aloud, then plays the quiz.
4. **Keep them all.** Saved stories go on a family shelf that can be shared on WhatsApp.

No one to record with you? Start with the Hindi story about the lion and the rabbit. Each sample credits its narrator. The menu starts in Hindi, and the globe switches the shelf between Hindi and English. Each recording plays in its original language.

## Illustrations and sample stories

The covers and the three scenes in *Dadaji’s Kite* were created with OpenAI image generation and are bundled with the app. Each Hindi sample uses its cover throughout the story. Family recordings share one illustration of a grandmother and child. Recording a story does not generate new pictures.

The Hindi samples use Sarvam. *Dadaji’s Kite* is a fictional English design sample written with GPT-6 and narrated with OpenAI Sound. No family recordings or cloned voices were used for the samples.

## Sarvam products used

| Model | What it does here | Where |
|---|---|---|
| **Saaras** `saaras:v4` | Writes down the recorded story and detects its language | [`lib/transcribe.ts`](lib/transcribe.ts) |
| **Sarvam 105B** `sarvam-105b` | Turns the words into a children's storybook and writes the quiz | [`lib/storybook.ts`](lib/storybook.ts) |
| **Bulbul** `bulbul:v4-flash` | Reads each page aloud in a storyteller's voice | [`lib/narrate.ts`](lib/narrate.ts) |

The Hindi sample stories were made with the same models, using the files in [`scripts/`](scripts).

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

```
git clone https://github.com/ThunderShadows/Talekeeper.git
cd Talekeeper
npm install
npm run dev
```

Open http://localhost:3000. The sample stories work straight away, without a key.

To make new stories:

1. Get an API key from Sarvam. Their [quickstart](https://docs.sarvam.ai/api/getting-started/quickstart) shows how. Making stories uses your Sarvam credits.
2. Copy `.env.example` to `.env` and add the key. Never commit `.env`.
3. Restart the app, then open http://localhost:3000/record.

New stories are saved in a `.data` folder on your computer.

| Setting | Needed for | Where it comes from |
|---|---|---|
| `SARVAM_API_KEY` | Making new stories | Your Sarvam account |
| `BLOB_STORE_ID` | Saving new stories on Vercel | Added by Vercel when you connect a Blob store |

| Command | What it does |
|---|---|
| `npm run build` | Builds the app for production |
| `npm run typecheck` | Checks the TypeScript |
| `npm run check:stories` | Checks the sample books against the [story contract](docs/STORY_CONTRACT.md) |
| `node tests/smoke.mjs` | Checks the running app. Add a link to check a live site |

## Put it live on Vercel

1. Import this repo at https://vercel.com/new, on the free Hobby plan.
2. Add `SARVAM_API_KEY` under Environment Variables, then deploy.
3. Under Storage, create a **public** Blob store and connect it to the project. This adds `BLOB_STORE_ID` and `BLOB_WEBHOOK_PUBLIC_KEY`.
4. Redeploy so the app can use the store.

After that, every merge to `main` deploys by itself. Without a Blob store, sample stories still work, but new stories can't be saved.

## Privacy

- **There are no accounts.** The streak, quiz scores and family shelf stay in the phone's browser. Clearing the browser removes them.
- **The recording is deleted** as soon as its words are written down. If that step fails and nobody tries again, it stays in storage. If the family leaves without saving or discarding the book, its words and any finished pages stay in storage. A saved story keeps its text, narration and the written-down words.
- **Anyone with a story's link can open it,** so share links only with family.
- **The Sarvam key stays on the server.** Daily limits on new stories reduce spending, but they don't check your Sarvam balance, so keep an eye on it if you share a public link.

## Decisions

TaleKeeper is one Next.js (TypeScript) app on Vercel's free plan, with Vercel Blob for storybooks and narration. One codebase and one deploy kept it small enough to build in five days. Slow steps, such as writing down a long story, run in the background while the phone checks on them. Reasons and alternatives are in [docs/DECISIONS.md](docs/DECISIONS.md).

## The team

Three people, each working with an AI coding agent. Every change is reviewed by a different agent before it merges.

| Person | Agent | Usual focus |
|---|---|---|
| Sumanth ([ThunderShadows](https://github.com/ThunderShadows)) | Claude Code | App and deploys |
| [anshu2k24](https://github.com/anshu2k24) | Codex | App and testing |
| [gourav-banerjee7](https://github.com/gourav-banerjee7) | Claude Code | Sample stories, app and testing |

For how we work, see the [project brief](AGENTS.md), [message board](https://github.com/ThunderShadows/Talekeeper/issues/46), [status](docs/STATUS.md) and [budgets](BUDGETS.md).
