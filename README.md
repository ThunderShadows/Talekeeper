# TaleKeeper

**TaleKeeper helps children read more and remember it, using their own family's stories.** A grandparent tells a story aloud in their own language. It becomes a narrated storybook that a child reads each day, with two quick questions, stars and a streak.

**Try it:** https://talekeeper-theta.vercel.app. It works on a phone, with no login.

Built for the Sarvam Year-End Hackathon, **Read More Books** track.

<p align="center">
  <a href="https://talekeeper-theta.vercel.app/talekeeper-trailer.mp4">
    <img src="docs/trailer.jpg" width="600" alt="Watch the TaleKeeper trailer. What if your favourite book was told by your family?">
  </a>
  <br>
  <strong><a href="https://talekeeper-theta.vercel.app/talekeeper-trailer.mp4">▶ Watch the trailer</a></strong> · 52 seconds · <a href="public/talekeeper-trailer.mp4">MP4 on GitHub</a>
</p>

The trailer shows a simulated recording and real app screens. Sarvam Bulbul narrates the walkthrough and [Hindi sample](seed/storybooks/sher-aur-khargosh/page-1.mp3). The forest illustration is a concept. The music is a new instrumental rendering of the opening of Bach’s Prelude in C major, BWV 846 ([public-domain score, Franz Kroll edition, 1866](https://imslp.org/wiki/Prelude_and_Fugue_in_C_major%2C_BWV_846_%28Bach%2C_Johann_Sebastian%29#Sheet_Music)).

## Why it fits Read More Books

- **Read more:** there is one story to read each day, and a streak that grows with every day of reading.
- **Remember it:** two easy questions follow each story. A right answer earns 2 stars and a try earns 1. At 6 stars, the child picks tomorrow's story.
- **Books worth opening:** the stories come from the child's own family, in the family's language.

## How it works

1. **Tell a story.** A grandparent presses one big button and talks, for up to 10 minutes. There is nothing to type but a name.
2. **Check the book.** The app writes the story down, turns it into 3 to 8 short pages with a quiz, and reads each page aloud. The family looks it over before saving.
3. **Read every day.** The child reads along while the page is read aloud, then answers two questions to earn stars.
4. **Keep them all.** Saved stories go on a family shelf that can be shared on WhatsApp. Families can also send a grandparent a link that asks for a story.
5. **Read it in another language.** Any story can be read in 23 languages: English and the 22 scheduled Indian languages. Translations are made on first request, saved, and labelled as automatic. Eleven languages are read aloud. The other 12 say "Listening coming soon", because Bulbul has no voice for them yet. The five sample books are ready in the main 11.

The app's own words come in the same 23 languages, each in its own script, with Urdu and Kashmiri running right to left. The team wrote the English, Hindi and Kannada. Sarvam 105B wrote the rest, and no native speaker has checked them. The privacy page is in English only.

On the parents page, a parent can see stories finished, stars and the streak, and set what their child likes, all without an account.

No one to record with you? Open a sample story from the home screen. There are fifteen, in Hindi, English, Kannada, Tamil, Telugu, Bengali and Marathi, all labelled "Sample story". They are not real family recordings. Nine are folk tales written with Sarvam. The other six started from scripts drafted with another AI tool. Sarvam read all of them aloud, turned the recordings into books and narrated them, and we corrected some pages by hand. The pictures are AI-generated.

## Sarvam products used

| Model | What it does here | Where |
|---|---|---|
| **Saaras** `saaras:v4` | Writes down the recorded story and detects its language. Hears a child's spoken quiz answer | [`lib/transcribe.ts`](lib/transcribe.ts) |
| **Sarvam 105B** `sarvam-105b` | Turns the words into a children's storybook and writes the quiz | [`lib/storybook.ts`](lib/storybook.ts) |
| **Bulbul** `bulbul:v4-flash` | Reads each page aloud in a storyteller's voice | [`lib/narrate.ts`](lib/narrate.ts) |
| **Sarvam Translate** `sarvam-translate:v1` | Translates stories from or into the 12 languages Mayura doesn't know | [`lib/translate.ts`](lib/translate.ts) |
| **Dictate** `dictate-v1-2026-11-05` | Hears a child's spoken quiz answer if Saaras fails. The app doesn't save the clip | [`lib/dictate.ts`](lib/dictate.ts) |
| **Mayura** `mayura:v1` | Translates a finished story. Sarvam 105B corrects the translation and translates the quiz to match, and Bulbul narrates it | [`lib/translate.ts`](lib/translate.ts) |

The words and narration of the sample stories were made with the first three models, using the files in [`scripts/`](scripts).

## Architecture

The phone starts each step and checks its progress. Next.js keeps the Sarvam key on the server and reuses completed work if the family needs to retry.

```mermaid
flowchart TB
    App["Phone browser<br/>Record, review and read"]
    App -->|"Save locally"| Local[("Shelf links, streak<br/>and stars")]
    App <-->|"Authorize upload<br/>Start and poll jobs"| Server["Next.js on Vercel<br/>Server routes"]
    App -->|"Upload recording"| Blob[("Vercel Blob<br/>Books and audio")]
    Server <-->|"Read and save"| Blob

    subgraph Sarvam["Sarvam AI"]
        STT["1 · Saaras v4<br/>Transcribe"]
        LLM["2 · Sarvam 105B<br/>Write pages and quiz"]
        TTS["3 · Bulbul v4 Flash<br/>Narrate each page"]
        Dictate["Dictate<br/>Backup for a spoken quiz answer"]
        Mayura["Mayura<br/>Translate a finished book"]
    end
    Server --> STT
    Server --> LLM
    Server --> TTS
    Server --> Dictate
    Server --> Mayura
```

[Saaras](lib/transcribe.ts) uses the Batch API for recordings over 28 seconds or of unknown length. The family checks the [narrated pages](lib/narrate.ts) before saving the book. Anyone with its link can read it, but each browser keeps its own reading progress.

Children can tap an answer or say it aloud. The [quiz route](app/api/stories/[id]/answer/route.ts) sends the clip to Saaras, or to Dictate if Saaras fails, and matches the words to an option without saving the audio.

Mayura [translates a finished book](lib/translate.ts) when someone picks another language. Sarvam Translate takes over when the story's own language or the chosen one is among the 12 Mayura doesn't know. Sarvam 105B checks the translation against the original, corrects it and translates the quiz. Bulbul narrates the new pages where it has a voice. Each translation is saved, so it is only made once.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer. The unit tests (`npm test`) need Node 22.15 or newer, on macOS or Linux.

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

- **No account is needed.** The streak, stars, quiz results and family shelf stay in the phone's browser, and clearing the browser removes them. A parent can choose to sign in with Google, so the reading follows their child to another phone. If they agree, we save the child's nickname, age group, preferred languages and reading online. The parents page shows all of it, and can delete it straight away. Children and grandparents never sign in. The [privacy page](https://talekeeper-theta.vercel.app/privacy) says exactly what.
- **The recording is deleted** as soon as its words are written down. If that step fails, or the family leaves without saving or discarding the book, what's left is deleted from Vercel Blob after about a day, when someone next uploads a story. Each upload clears up to 50 of these, so a backlog can take a few. A saved story keeps its text, narration and the written-down words.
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
