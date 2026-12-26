# Release check for 26 December 2026

**Hold sign-off.** On [production](https://talekeeper-theta.vercel.app), normal reading worked. Lost connections exposed two failures. Recheck these on the next deployment before filming.

| Priority | How to reproduce | Expected and observed |
| --- | --- | --- |
| High · [#126](https://github.com/ThunderShadows/Talekeeper/issues/126) | In an offline Blob simulation, lose the Save response. Return a cached 404 for the saved story while storage still has it. Confirm Discard. | Discard should refuse. It returned success and scheduled saved MP3s for deletion. No live data was touched. |
| High · [#122](https://github.com/ThunderShadows/Talekeeper/issues/122#issuecomment-8085287011) | On the live reader, play page 1, block the page 2 MP3, tap Next, then reconnect. | Listen should retry. Three taps made no request. Back, Next, Listen restored playback. |

## Live checks

26 Dec, 10:41–10:44 IST. GitHub reported a successful Vercel deployment for main at [9694f09](https://github.com/ThunderShadows/Talekeeper/commit/9694f095b7f372d93eeda5aa44d3cd193e42f2e0). Desktop Chrome 159.0.8154.112 emulated a 375×812 touch screen. We used clean profiles and synthetic audio.

- All 12 checks passed with `node tests/smoke.mjs https://talekeeper-theta.vercel.app`. The shelf fit widths of 320, 375, 390 and 500 pixels. The only book was the labelled Hindi lion and rabbit sample.
- Denying microphone access showed guidance. File selection rejected text and played a WAV. A late permission grant or denial kept the selected file and left no active tracks. Record again, the timer, Stop and playback worked. Blocking the upload before it left the browser preserved the clip and enabled retry.
- The Hindi text and MP3 sources matched all four pages. Next, Back, Listen and Pause worked online. Two right answers and a wrong one gave feedback and 2/3. Restarting Chrome kept that score, one story and one day.
- `scripts/simulate-days.mjs` passed six days using taps. The streak reached three, reset after a missed day and grew to two. The best score stayed at 3/3.
- Chrome reported no installability errors. The manifest and 192 and 512 pixel icons passed. Physical Android and iPhone installation and standalone launch remain unverified.

## Local rehearsal

The same revision ran on local storage with the Hindi sample standing in for the three Sarvam responses. A local MP3 upload went through transcription, book creation and narration using those fixtures. The raw clip was removed. Saving required a teller. All four saved pages played, the quiz scored 3/3 and a fresh profile opened the family link. The WhatsApp text contained only the family book. No message was sent.

Discarding a second, unsaved book removed its files and kept the first. At 30 stories the recorder showed the daily limit. This rehearsal used no credits. The [last live generation run](LIVE_FULL_RUN.md) was on 25 Dec. Confirm one real generation on the release revision, retest all approved samples, and test spoken answers once #76 ships.
