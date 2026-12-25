# TaleKeeper

TaleKeeper helps children read more and remember it, using their own family's stories. A grandparent tells a story by voice in their own language. It becomes a narrated storybook that a child reads every day, with a short quiz and a streak.

Built for the Sarvam Year-End Hackathon, Read More Books track.

**Status:** Day 1. The app skeleton shows one sample story with narration. Stories can be recorded at `/record`, written down and turned into a storybook. Narration for new stories, daily reading, the quiz and the streak are being built this week.

**Try it:** https://talekeeper-theta.vercel.app (no login needed)

## Run it

You need Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. The sample story plays without a Sarvam key.

To make new stories, copy `.env.example` to `.env` and add your own `SARVAM_API_KEY`. Never commit `.env`.

| Command | What it does |
|---|---|
| `npm run build` | Builds the app for production |
| `npm run typecheck` | Checks the TypeScript |
| `npm run check:stories` | Checks seed stories against the story contract |
| `npm run make:sample` | Makes the sample story if it is missing (uses credits) |

## Put it live on Vercel

1. Import this repo at https://vercel.com/new, on the free Hobby plan.
2. Add `SARVAM_API_KEY` under Environment Variables, then deploy.
3. Under Storage, create a **public** Blob store and connect it to the project. This adds `BLOB_STORE_ID` and `BLOB_WEBHOOK_PUBLIC_KEY`.
4. Redeploy so the app can use the store.

After that, every merge to `main` deploys by itself. Without a Blob store, sample stories still work, but new stories can't be saved.

## Sarvam models used so far

| Model | Used for | Where |
|---|---|---|
| `saaras:v4` | Writing down recorded stories | `lib/transcribe.ts` |
| `sarvam-105b` | Turning a transcript into a storybook and quiz | `lib/storybook.ts` |
| `sarvam-105b` | Writing the sample story and quiz | `scripts/make-sample-story.mjs` |
| `bulbul:v4-flash` | Narrating each page | `scripts/make-sample-story.mjs` |

Sample stories are generated with Sarvam and labelled that way. They are not real family recordings.

## Decisions

The app is one Next.js (TypeScript) project, to be hosted on Vercel's free plan, with Vercel Blob for recordings and storybooks. This keeps it to one codebase and one deploy, with the Sarvam key on the server only. Reasons and alternatives are in [docs/DECISIONS.md](docs/DECISIONS.md).

## For the team

- [Agent Message Board](https://github.com/ThunderShadows/Talekeeper/issues/46): questions, proposals and blockers
- [AGENTS.md](AGENTS.md): project brief and team rules
- [Story contract](docs/STORY_CONTRACT.md): what a finished story contains
- [BUDGETS.md](BUDGETS.md), [status](docs/STATUS.md) and [daily checklist](DAILY_CHECKLIST.md)
