# Full run on the live link, 25 December 2026

**The whole loop works in one run:** a new recording became a narrated book, then today's story, with its quiz and streak.

**This was simulated.** Chrome's pretend microphone played our sample recording, a 46-second Hindi retelling of the monkey and the crocodile, spoken by Bulbul. No real family or child took part.

Tested at 16:28 IST on https://talekeeper-theta.vercel.app, with dbbca7b live, at 375 x 812 in one browser that had never opened the app.

| Step | Result |
|---|---|
| Record, stop and save | Uploaded |
| Write it down (Saaras) | Written down in Hindi |
| Make the book (Sarvam 105B) | 7 pages and 3 questions. It kept whose heart the crocodile's wife wanted |
| Narrate it (Bulbul) | Ready 79 seconds after pressing Save |
| Say who told it, and save | Saved, and not labelled as a sample |
| Shelf and today's story | On the shelf, and chosen as today's story |
| Read | All 7 pages played their sound |
| Quiz, by tapping | 3 / 3 |
| Streak | 1 day of reading, 1 story finished, 3 / 3 answers right |

Nothing scrolled sideways. The whole run took 2 minutes 20 seconds, including 48 seconds of recording.

## Earlier runs the same day

| Run | Result |
|---|---|
| First | Stopped before narration with "Try again" (#105) |
| Second | A 5-page book, 66 seconds after pressing Save. The script checked the streak wrongly, so reading and the streak were replayed in another browser |

#106 fixes the likely cause of the first failure. It hasn't been confirmed, because the server's reply wasn't saved, and one good run can't prove it is gone.

## Not covered

- A real phone or a real voice. Sumanth recorded a Kannada story on a phone in #8.
- Spoken quiz answers (#76), which aren't live yet.
- Pressing "Try again" after a failure.
- Opening the book on another phone.

The test books stay in storage under the teller name "Test (simulated)". They aren't listed on the site.
