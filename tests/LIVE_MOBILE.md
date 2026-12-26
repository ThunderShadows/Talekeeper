# Mobile QA, 25 December 2026

## Regression check for #33, 16:28–16:29 IST

**All 11 smoke checks passed** on [production](https://talekeeper-theta.vercel.app) at `dbbca7b`. The storage failures in #75 and #80 cleared. The recording screen now offers Save, and the transcript and storybook routes reject malformed input with HTTP 400. The [earlier live save test](https://github.com/ThunderShadows/Talekeeper/issues/80) also opened the book in a second browser.

Chrome 159 used a fresh 375×812 touch profile. We used synthetic audio and the published Hindi sample. No family recordings, uploads or paid calls were needed.

| Live check | Result |
| --- | --- |
| No microphone (#35) | Denying permission put the bilingual Sarvam sample link below the alert. It opened the labelled book and played audio without an upload. |
| Recorder | Rejected a text file, played a WAV and recorded 15 seconds. Stop released the track. With the upload blocked before it left the browser, Save showed a bilingual error and became available again. The same preview played offline and after reconnecting. |
| Reading and quiz | All four pages matched the seed. The MP3s returned HTTP 206 and played. Pause, resume and navigation worked. Right, wrong, right gave 2/3. The choices locked after each answer. |
| Progress | Reload kept one day, one story and 2/3. A separate 320×568 profile started empty. Six simulated days showed streaks of 1, 2, 3, a missed day, then 1 and 2. The best score stayed at 3/3. |
| Installation | Chrome offered installation. Manifest and icons passed. Physical installation and iPhone launch remain unverified. |

### Offline checks on the same revision

- **#74 and #83.** The retry shared the original deadline. Thirty consecutive runs of the narration tests passed, including the concurrent start check.
- **#87.** Replaying four cached Hindi responses through the parser put the owner of the heart on page 3 before the monkey’s excuse on page 4 or 5. These were the existing prompt experiments from #89.
- **#96.** A clean install resolved Zod 4.6.7 under Blob 2.9.0. The production dependency audit reported zero vulnerabilities.
- **#105.** Mock storage recovered from stale misses, rejected genuine misses and stopped after the retry limit. The live cause is unconfirmed. Track the paid end-to-end retest in [#21](https://github.com/ThunderShadows/Talekeeper/issues/21).

The build, typecheck, story validation and 37 tests passed. This pass did not exercise spoken answers, live deletion or daily limits.

## Original report for #25, 15:07–15:09 IST

Tested [production](https://talekeeper-theta.vercel.app) at 15:07–15:09 IST, including a repeat after 7e1f207 deployed. Chrome 159.0.8154.112 used touch emulation at 320×640, 375×812 and 390×844. The microphone input was synthetic. No family data, uploads or Sarvam calls were used.

| Check | Result |
| --- | --- |
| Home | Opened without login. Hindi text rendered, the sample was labelled and the daily story opened. No horizontal scrolling. |
| Reader | All four Hindi pages matched the seed text. Each played the corresponding MP3. Pause, Back and Next worked. |
| Tap quiz | Answered right, wrong, right. Each question showed the expected answer and locked the choices. The final score was 2/3. |
| Progress | One day and one finished story survived reload. At 375×812 the same profile kept both after restarting Chrome. A fresh profile showed neither. |
| Recorder | Denying microphone access showed recovery instructions. A text file was rejected. An MP3 played locally. Recording, timer, Stop, preview and Record again worked. |
| Installability | Chrome reported no manifest or installability errors. The 192, 512 and Apple 180 px icons loaded. Installation and standalone launch still need a physical device. |

Originally **7 of 10 checks passed**. The recorder lacked a save button and the malformed transcript and storybook requests each returned 503 instead of 400. See the recheck above for the resolution.
