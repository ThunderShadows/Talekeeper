# Mobile QA, 25 December 2026

**Reading works. Saving a new story is blocked by [#75](https://github.com/ThunderShadows/Talekeeper/issues/75).**

Tested [production](https://talekeeper-theta.vercel.app) at 15:07–15:09 IST, including a repeat after 7e1f207 deployed. Chrome 159.0.8154.112 used touch emulation at 320×640, 375×812 and 390×844. The microphone input was synthetic. No family data, uploads or Sarvam calls were used.

| Check | Result |
| --- | --- |
| Home | Opened without login. Hindi text rendered, the sample was labelled and the daily story opened. No horizontal scrolling. |
| Reader | All four Hindi pages matched the seed text. Each played the corresponding MP3. Pause, Back and Next worked. |
| Tap quiz | Answered right, wrong, right. Each question showed the expected answer and locked the choices. The final score was 2/3. |
| Progress | One day and one finished story survived reload. At 375×812 the same profile kept both after restarting Chrome. A fresh profile showed neither. |
| Recorder | Denying microphone access showed recovery instructions. A text file was rejected. An MP3 played locally. Recording, timer, Stop, preview and Record again worked. |
| Installability | Chrome reported no manifest or installability errors. The 192, 512 and Apple 180 px icons loaded. Installation and standalone launch still need a physical device. |

## Recheck after storage is connected

Run `node tests/smoke.mjs https://talekeeper-theta.vercel.app`. **7 of 10 passed.** The recorder had no save button and the malformed transcript and storybook requests each returned 503 instead of 400. All three failures share the same storage dependency.

After redeploy, expect all ten checks to pass. Then use the [smoke checklist](SMOKE_CHECKLIST.md) to verify offline save recovery, transcription, book review, saving or discarding and reopening a family story. Daily limits and spoken quiz answers were not exercised.
