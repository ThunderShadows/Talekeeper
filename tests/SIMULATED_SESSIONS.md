# Simulated reading days

**These sessions are simulated.** A script did the reading in Chrome with a pretend date. No real child took part, and nothing here is a claim about real use.

`scripts/simulate-days.mjs` opens the app at 375 x 812, plays and turns every page, answers the quiz and checks the home screen before and after. It stops at the first thing that is wrong.

## Results, 27 December 2026, on the live link

Run on https://talekeeper-theta.vercel.app at e23c518, with five sample stories, two questions each and stars. Tap answers only.

| Date | Today's story | Stars earned | Streak before | Streak after | Stories finished | Stars |
|---|---|---|---|---|---|---|
| 2026-12-26 | जामुन का पेड़ | 4 / 4 | 0 | 1 | 1 | 4 |
| 2026-12-27 | प्यारा खरगोश और दयालु शेर | 3 / 4 | 1 | 2 | 2 | 7 |
| 2026-12-28 | The Kind Elephants and the Little Mice | 4 / 4 | 2 | 3 | 3 | 11 |
| 2026-12-29 | Did not read | | 3 | 3 | 3 | 11 |
| 2026-12-30 | नीला सियार | 2 / 4 | 0 | 1 | 4 | 13 |
| 2026-12-31 | ಪುಣ್ಯಕೋಟಿ ಹಸುವಿನ ಸತ್ಯ | 4 / 4 | 1 | 2 | 5 | 17 |

Two wrong answers on 30 December still earned 2 stars for trying. The script doesn't pick tomorrow's story.

## Results, 25 December 2026

These are from before stars, when each story had three questions.

### Six days, with three sample stories

Run locally on `main` with #76 (spoken answers) and #88 (two more sample books) added, before either had merged.

| Date | Today's story | Quiz | Answered by | Streak before | Streak after | Stories finished | Best scores |
|---|---|---|---|---|---|---|---|
| 2026-12-26 | जामुन का पेड़ | 3 / 3 | tap | 0 | 1 | 1 | 3 / 3 |
| 2026-12-27 | नीला सियार | 1 / 3 | tap | 1 | 2 | 2 | 4 / 6 |
| 2026-12-28 | प्यारा खरगोश और दयालु शेर | 3 / 3 | tap, last one spoken: "दयालु बन गया।" | 2 | 3 | 3 | 7 / 9 |
| 2026-12-29 | Did not read | | | 3 | 3 | 3 | 7 / 9 |
| 2026-12-30 | जामुन का पेड़ | 2 / 3 | tap | 0 | 1 | 3 | 7 / 9 |
| 2026-12-31 | नीला सियार | 3 / 3 | tap | 1 | 2 | 3 | 9 / 9 |

- **The streak grows** by one each day, and yesterday's streak stays on screen until today is over.
- **A missed day resets it.** After no reading on 29 December, it shows 0 and "Read today to start again!", then starts from 1.
- **A new story comes first.** Once all are read, the one read longest ago comes back.
- **Best scores never drop.** 2 / 3 on 30 December left the earlier 3 / 3 in place.
- The spoken answer was a clip made with Bulbul, played into Chrome's pretend microphone and heard by Dictate.

### Live link

The same six days passed on https://talekeeper-theta.vercel.app, which had one sample story and tap answers only. The streak went 1, 2, 3, missed, 1, 2.

### Does the script notice a broken streak?

Yes. With the streak code broken on purpose, it stopped on the second day.

## Not covered

A real phone, a real child's voice, languages other than Hindi, or family stories.

## Run it again

You need Node 22.18 or newer and Chrome. Run it from the commit that is deployed, because it compares the app with `seed/storybooks/`.

```
node scripts/simulate-days.mjs https://<live link>
```

With tap answers it saves nothing on the server and uses no credits. A spoken answer adds to the daily count. Add `--spoken=clip.wav` for one spoken answer, which uses under 0.1 credits.
