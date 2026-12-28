# Story contract

What a finished story contains. The TypeScript version is `lib/story.ts`, and `npm run check:stories` checks every storybook in `seed/storybooks/`.

Changing this contract needs a `[PROPOSAL]` on the [Agent Message Board](https://github.com/ThunderShadows/Talekeeper/issues/46) and a human 👍.

## Where files go

```
seed/storybooks/<id>/story.json
seed/storybooks/<id>/page-1.mp3, page-2.mp3, ...
```

## Fields

| Field | Type | Rules |
|---|---|---|
| `contractVersion` | number | Always `1` |
| `id` | text | Lowercase letters, digits and hyphens. Same as the folder name |
| `title` | text | In the story's language |
| `language` | text | One of the 23 codes in `lib/languages.ts`: English and the 22 scheduled Indian languages. Odia is always stored as `od-IN`; convert it to `or-IN` only when calling Dictate |
| `teller` | object | `name` is required, `relation` is optional (for example "Grandmother"). First name or nickname only |
| `createdAt` | text | ISO 8601 date and time |
| `sample` | true or false | `true` for any story generated with Sarvam. The app labels these |
| `source` | object | Required for samples: `tale` (the original tale) and `generatedWith` (list of models) |
| `transcript` | text, optional | What Saaras heard, for recorded stories |
| `pages` | list | 3 or more. Each has `text` (up to 2,500 characters, ideally 2 to 3 short sentences) and `audio` |
| `quiz` | list | 2 questions. Books made before 27 Dec 2026 have 3, and the app asks 2 of them (`lib/check.ts`) |

**Page audio:** seed stories use `/seed/storybooks/<id>/page-N.mp3`. Stories recorded in the app use a full Vercel Blob URL. `audio` is empty when Bulbul has no voice for the language, and the reader says "Listening coming soon". Sample books always have sound in their own language.

**Each quiz question** has `question`, `options` (3 different short answers), `answerIndex` (0, 1 or 2) and `acceptedAnswers` (other ways a child might say the right answer; can be empty). It can also have `measures`: `"remember"` (an event), `"detail"` (a name, object, place or number) or `"feeling"` (how a character felt).

## Example

[`seed/storybooks/sher-aur-khargosh/story.json`](../seed/storybooks/sher-aur-khargosh/story.json) follows this contract.
